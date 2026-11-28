import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from starlette import status
from starlette.requests import Request
from starlette.responses import JSONResponse

from app.cache import get_cache
from app.db import Base, engine
from app.models import *  # noqa
from app.exceptions import BusinessException, error_status_code_map, ErrorSchema
from app.routers.auth import auth_router
# from app.routers.client import client_router
from app.routers.driver import driver_router
from app.routers.race import race_router

from app.deps import get_logger, forbid_writes_if_read_only

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logging.getLogger("uvicorn.access").disabled = True
@asynccontextmanager
async def lifespan(app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

    await engine.dispose()


app = FastAPI(lifespan=lifespan, dependencies=[Depends(forbid_writes_if_read_only)])

app.add_middleware( # noqa
    CORSMiddleware, # noqa
    allow_origins=[ # noqa
        "http://localhost:3001",
        "http://127.0.0.1:3001",
    ],
    allow_credentials=True, # noqa
    allow_methods=["*"], # noqa
    allow_headers=["*"], # noqa
)

app.include_router(driver_router)
app.include_router(race_router)
app.include_router(auth_router)
# app.include_router(client_router)


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(
        request: Request,
        exc: RequestValidationError,
) -> JSONResponse:
    logger = get_logger().getChild(__name__)

    details = []
    for err in exc.errors():
        loc = err.get("loc", ())
        field = ".".join(str(p) for p in loc[1:]) if len(loc) > 1 else str(loc[0])
        msg = err.get("msg", "").removeprefix("Value error, ")
        details.append(f"{field}: {msg}")

    full_message = "; ".join(details)

    logger.warning(
        "%s %s -> 422 VALIDATION_ERROR: %s",
        request.method, request.url.path, full_message,
    )

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content=ErrorSchema(
            code="VALIDATION_ERROR",
            message=full_message,
        ).model_dump(),
    )
@app.exception_handler(BusinessException)
async def business_exception_handler(
        request: Request,
        exc: BusinessException,
) -> JSONResponse:
    logger = get_logger().getChild(__name__)
    status_code = error_status_code_map[exc.error_code]
    logger.warning(
        "%s %s -> %d %s: %s",
        request.method, request.url.path, status_code, exc.error_code.name, exc.message,
    )
    return JSONResponse(
        status_code=error_status_code_map[exc.error_code],
        content=ErrorSchema(code=exc.error_code.name, message=exc.message).model_dump(),
    )


SAFE_METHODS = {"GET", "HEAD", "OPTIONS"}
@app.middleware("http")
async def invalidate_on_write(request: Request, call_next):
    logger = get_logger()
    cache = get_cache(logger)
    response = await call_next(request)
    if request.method not in SAFE_METHODS and response.status_code < 400:
        cache.invalidate("drivers")
        cache.invalidate("races")
    return response