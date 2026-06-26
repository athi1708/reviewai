from sqlalchemy import String, Integer, DateTime, Text, ForeignKey, Enum
from sqlalchemy.orm import Mapped, mapped_column, relationship
from datetime import datetime, timezone
import enum
from db.database import Base


class PRStatus(str, enum.Enum):
    open = "open"
    merged = "merged"
    closed = "closed"
    draft = "draft"


class ReviewVerdict(str, enum.Enum):
    approved = "approved"
    changes = "changes"
    critical = "critical"


class IssueSeverity(str, enum.Enum):
    high = "high"
    medium = "medium"
    low = "low"
    clean = "clean"


class IssueType(str, enum.Enum):
    bug = "bug"
    security = "security"
    performance = "performance"
    style = "style"
    docs = "docs"


class Repository(Base):
    __tablename__ = "repositories"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    name: Mapped[str] = mapped_column(String(200), nullable=False)
    full_name: Mapped[str] = mapped_column(String(300), unique=True, nullable=False)
    branch: Mapped[str] = mapped_column(String(100), default="main")
    health_score: Mapped[int] = mapped_column(Integer, default=100)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc), onupdate=lambda: datetime.now(timezone.utc))

    pull_requests: Mapped[list["PullRequest"]] = relationship("PullRequest", back_populates="repository", cascade="all, delete-orphan")


class PullRequest(Base):
    __tablename__ = "pull_requests"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    pr_number: Mapped[int] = mapped_column(Integer, nullable=False)
    title: Mapped[str] = mapped_column(String(500), nullable=False)
    author: Mapped[str] = mapped_column(String(200), nullable=False)
    author_avatar: Mapped[str] = mapped_column(String(500), default="")
    repo_id: Mapped[int] = mapped_column(ForeignKey("repositories.id"), nullable=False)
    status: Mapped[PRStatus] = mapped_column(Enum(PRStatus), default=PRStatus.open)
    lines_added: Mapped[int] = mapped_column(Integer, default=0)
    lines_removed: Mapped[int] = mapped_column(Integer, default=0)
    diff_url: Mapped[str] = mapped_column(String(500), default="")
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    repository: Mapped["Repository"] = relationship("Repository", back_populates="pull_requests")
    reviews: Mapped[list["Review"]] = relationship("Review", back_populates="pull_request", cascade="all, delete-orphan")


class Review(Base):
    __tablename__ = "reviews"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    pr_id: Mapped[int] = mapped_column(ForeignKey("pull_requests.id"), nullable=False)
    filename: Mapped[str] = mapped_column(String(500), nullable=False)
    verdict: Mapped[ReviewVerdict] = mapped_column(Enum(ReviewVerdict), default=ReviewVerdict.approved)
    summary: Mapped[str] = mapped_column(Text, default="")
    confidence: Mapped[int] = mapped_column(Integer, default=90)
    created_at: Mapped[datetime] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    pull_request: Mapped["PullRequest"] = relationship("PullRequest", back_populates="reviews")
    issues: Mapped[list["ReviewIssue"]] = relationship("ReviewIssue", back_populates="review", cascade="all, delete-orphan")


class ReviewIssue(Base):
    __tablename__ = "review_issues"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True)
    review_id: Mapped[int] = mapped_column(ForeignKey("reviews.id"), nullable=False)
    issue_type: Mapped[IssueType] = mapped_column(Enum(IssueType), default=IssueType.bug)
    severity: Mapped[IssueSeverity] = mapped_column(Enum(IssueSeverity), default=IssueSeverity.medium)
    message: Mapped[str] = mapped_column(Text, nullable=False)
    line_number: Mapped[str] = mapped_column(String(20), default="")
    suggestion: Mapped[str] = mapped_column(Text, default="")

    review: Mapped["Review"] = relationship("Review", back_populates="issues")
