from pydantic import BaseModel


# Request to update menu item availability
class AvailabilityUpdate(BaseModel):

    is_available: bool