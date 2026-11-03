import math
from sqlalchemy.orm import Query

def paginate(query: Query, page: int, size: int):
    total = query.count()
    items = query.offset((page - 1) * size).limit(size).all()
    
    total_pages = math.ceil(total / size) if size > 0 else 0
    
    return {
        "items": items,
        "meta": {
            "total_items": total,
            "total_pages": total_pages,
            "current_page": page,
            "page_size": size,
            "has_next": page < total_pages,
            "has_previous": page > 1
        }
    }