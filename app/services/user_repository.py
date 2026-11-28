from abc import ABC, abstractmethod
from typing import Annotated

import bcrypt
from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.api_config import ApiConfigDep
from app.db import DbSessionDep
from app.deps import LoggerDep
from app.exceptions import BusinessException, ErrorCode
from app.models.user_model import UserModel
from app.schemas.user import UserPost, UserRead
from app.services.repository import AbstractAsyncRepository, AsyncRepository


class AbstractUserRepository(AbstractAsyncRepository[UserModel, UserPost, UserPost, UserRead], ABC):
    @abstractmethod
    async def register(self, cred: UserPost) -> UserRead:
        pass

    @abstractmethod
    async def login(self, cred: UserPost) -> UserRead:
        pass


class UserRepository(AbstractUserRepository, AsyncRepository):
    def __init__(self, db: DbSessionDep, logger: LoggerDep, api_config: ApiConfigDep) -> None:
        super().__init__(db, UserModel, UserRead, logger, api_config)

    async def register(self, cred: UserPost) -> UserRead:
        hashed_password = bcrypt.hashpw(cred.password.encode(), bcrypt.gensalt())
        try:
            db_entity = UserModel(login=cred.login, password_hash=hashed_password.decode())
            self.db.add(db_entity)
            await self.db.flush()
            await self.db.refresh(db_entity)
            self.logger.info(f"Added entity with id {db_entity.id}")
            return self.read_schema.model_validate(db_entity)
        except IntegrityError:
            raise BusinessException.from_code(ErrorCode.USER_ALREADY_EXISTS)

    async def login(self, cred: UserPost) -> UserRead:
        query = select(UserModel).where(UserModel.login == cred.login)
        result = await self.db.scalar(query)
        if not result:
            raise BusinessException.from_code(ErrorCode.INVALID_CREDENTIALS)

        if bcrypt.checkpw(cred.password.encode(), result.password_hash.encode()):
            return UserRead.model_validate(result)

        raise BusinessException.from_code(ErrorCode.INVALID_CREDENTIALS)


UserRepoDep = Annotated[AbstractUserRepository, Depends(UserRepository)]
