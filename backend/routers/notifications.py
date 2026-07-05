from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
from typing import Optional
from db.database import get_db
from models import Notification

router = APIRouter(prefix="/api/notifications", tags=["notifications"])


@router.get("")
async def get_notifications(
    skip: int = 0,
    limit: int = 50,
    user_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(Notification).order_by(desc(Notification.created_at)).offset(skip).limit(limit)
    if user_id:
        query = query.where(Notification.user_id == user_id)

    result = await db.execute(query)
    notifs = result.scalars().all()
    return [
        {
            "id": n.id,
            "type": n.type.value,
            "title": n.title,
            "body": n.body,
            "repo": n.repo,
            "pr_number": n.pr_number,
            "read": n.read,
            "time": n.created_at.isoformat(),
        }
        for n in notifs
    ]


@router.get("/unread-count")
async def get_unread_count(
    user_id: Optional[int] = None,
    db: AsyncSession = Depends(get_db)
):
    query = select(func.count(Notification.id)).where(Notification.read == False)
    if user_id:
        query = query.where(Notification.user_id == user_id)
    count = (await db.execute(query)).scalar() or 0
    return {"count": count}


@router.patch("/{notif_id}/read")
async def mark_read(notif_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Notification).where(Notification.id == notif_id))
    notif = result.scalar_one_or_none()
    if notif:
        notif.read = True
        await db.commit()
    return {"status": "ok"}


@router.patch("/read-all")
async def mark_all_read(user_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    query = select(Notification).where(Notification.read == False)
    if user_id:
        query = query.where(Notification.user_id == user_id)
    result = await db.execute(query)
    notifs = result.scalars().all()
    for n in notifs:
        n.read = True
    await db.commit()
    return {"status": "ok", "updated": len(notifs)}


@router.delete("/{notif_id}")
async def delete_notification(notif_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Notification).where(Notification.id == notif_id))
    notif = result.scalar_one_or_none()
    if notif:
        await db.delete(notif)
        await db.commit()
    return {"status": "deleted"}


@router.delete("/clear/all")
async def clear_all(user_id: Optional[int] = None, db: AsyncSession = Depends(get_db)):
    query = select(Notification)
    if user_id:
        query = query.where(Notification.user_id == user_id)
    result = await db.execute(query)
    notifs = result.scalars().all()
    for n in notifs:
        await db.delete(n)
    await db.commit()
    return {"status": "cleared", "count": len(notifs)}