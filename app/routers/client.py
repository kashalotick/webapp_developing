# from typing import Annotated
# from urllib import request
#
# from fastapi import APIRouter, Query
# from starlette.requests import Request
# from starlette.templating import Jinja2Templates
#
# from app.services.driver_repository import DriverRepoDep
#
# client_router = APIRouter(prefix="", include_in_schema=False)
#
# templates = Jinja2Templates(directory="templates")
#
#
# @client_router.get("/races")
# async def get_races_page(request: Request):
#     return templates.TemplateResponse(request, "races.html")
#
#
# @client_router.get("/races/{race_id}")
# async def get_race_page_by_id(race_id: int, request: Request):
#     return templates.TemplateResponse(request, "race_by_id.html")
#
#
# @client_router.get("/drivers")
# async def get_drivers_page(request: Request, driver_repo: DriverRepoDep, page: Annotated[int, Query(ge=1)] = 1
# ):
#     drivers = await driver_repo.get_all(page)
#     return templates.TemplateResponse(request, "drivers.html", {"drivers": drivers})
#
#
# @client_router.get("/drivers/{driver_id}")
# async def get_driver_page_by_id(driver_id: int, request: Request):
#     return templates.TemplateResponse(request, "driver_by_id.html")
#
#
# # @client_router.get("/races/{race_id}/drivers")
# # async def get_race_drivers(race_id: int, request: Request):
# #     return templates.TemplateResponse(request, "races.html")
# #
# #
# # @client_router.get("/drivers/{driver_id}/races")
# # async def get_driver_races(driver_id: int, request: Request):
# #     return templates.TemplateResponse(request, "races.html")
#
#
# @client_router.get("/login")
# async def get_login_page(request: Request):
#     return templates.TemplateResponse(request, "races.html")
#
# @client_router.get("/register")
# def get_register_page(request: Request):
#     return templates.TemplateResponse(request, "races.html")
