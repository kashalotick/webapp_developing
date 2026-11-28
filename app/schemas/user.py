from pydantic import BaseModel, ConfigDict


class UserPost(BaseModel):
    login: str
    password: str

class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    login: str

class AccessTokenRead(BaseModel):
    token: str