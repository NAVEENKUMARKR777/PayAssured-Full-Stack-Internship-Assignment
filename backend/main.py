from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, condecimal
from typing import List, Optional
from datetime import date
from sqlalchemy import create_engine, Column, Integer, String, Date, Numeric, Text, ForeignKey
from sqlalchemy.orm import sessionmaker, declarative_base, relationship, Session
import os

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://payassured:payassured@localhost:5432/payassured_db",
)

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class Client(Base):
    __tablename__ = "clients"

    id = Column(Integer, primary_key=True, index=True)
    client_name = Column(String(255), nullable=False)
    company_name = Column(String(255), nullable=False)
    city = Column(String(255), nullable=False)
    contact_person = Column(String(255), nullable=False)
    phone = Column(String(50), nullable=False)
    email = Column(String(255), nullable=False, unique=True)

    cases = relationship("Case", back_populates="client")


class Case(Base):
    __tablename__ = "cases"

    id = Column(Integer, primary_key=True, index=True)
    client_id = Column(Integer, ForeignKey("clients.id", ondelete="RESTRICT"), nullable=False, index=True)
    invoice_number = Column(String(100), nullable=False)
    invoice_amount = Column(Numeric(12, 2), nullable=False)
    invoice_date = Column(Date, nullable=False)
    due_date = Column(Date, nullable=False, index=True)
    status = Column(String(50), nullable=False, default="New")
    last_follow_up_notes = Column(Text, nullable=True)

    client = relationship("Client", back_populates="cases")


def create_db():
    Base.metadata.create_all(bind=engine)


class ClientCreate(BaseModel):
    client_name: str = Field(..., max_length=255)
    company_name: str = Field(..., max_length=255)
    city: str = Field(..., max_length=255)
    contact_person: str = Field(..., max_length=255)
    phone: str = Field(..., max_length=50)
    email: EmailStr


class ClientOut(ClientCreate):
    id: int

    class Config:
        from_attributes = True


class CaseBase(BaseModel):
    client_id: int
    invoice_number: str = Field(..., max_length=100)
    invoice_amount: condecimal(max_digits=12, decimal_places=2)
    invoice_date: date
    due_date: date
    status: str = Field(..., pattern="^(New|In Follow-up|Partially Paid|Closed)$")
    last_follow_up_notes: Optional[str] = None


class CaseCreate(CaseBase):
    pass


class CaseUpdate(BaseModel):
    status: Optional[str] = Field(
        None, pattern="^(New|In Follow-up|Partially Paid|Closed)$"
    )
    last_follow_up_notes: Optional[str] = None


class CaseOut(BaseModel):
    id: int
    client_id: int
    client_name: str
    invoice_number: str
    invoice_amount: condecimal(max_digits=12, decimal_places=2)
    invoice_date: date
    due_date: date
    status: str
    last_follow_up_notes: Optional[str]

    class Config:
        from_attributes = True


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


app = FastAPI(title="PayAssured Invoice Recovery Case Tracker API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup():
    create_db()


@app.post("/clients", response_model=ClientOut, status_code=201)
def create_client(client: ClientCreate, db: Session = Depends(get_db)):
    existing = db.query(Client).filter(Client.email == client.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Client with this email already exists")
    db_client = Client(**client.dict())
    db.add(db_client)
    db.commit()
    db.refresh(db_client)
    return db_client


@app.get("/clients", response_model=List[ClientOut])
def list_clients(db: Session = Depends(get_db)):
    clients = db.query(Client).order_by(Client.client_name.asc()).all()
    return clients


@app.post("/cases", response_model=CaseOut, status_code=201)
def create_case(case: CaseCreate, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == case.client_id).first()
    if not client:
        raise HTTPException(status_code=400, detail="Invalid client_id")

    db_case = Case(
        client_id=case.client_id,
        invoice_number=case.invoice_number,
        invoice_amount=case.invoice_amount,
        invoice_date=case.invoice_date,
        due_date=case.due_date,
        status=case.status,
        last_follow_up_notes=case.last_follow_up_notes,
    )
    db.add(db_case)
    db.commit()
    db.refresh(db_case)
    return CaseOut(
        id=db_case.id,
        client_id=db_case.client_id,
        client_name=client.client_name,
        invoice_number=db_case.invoice_number,
        invoice_amount=db_case.invoice_amount,
        invoice_date=db_case.invoice_date,
        due_date=db_case.due_date,
        status=db_case.status,
        last_follow_up_notes=db_case.last_follow_up_notes,
    )


@app.get("/cases", response_model=List[CaseOut])
def list_cases(
    status: Optional[str] = None,
    sort_due_date: Optional[str] = None,
    db: Session = Depends(get_db),
):
    query = (
        db.query(Case, Client.client_name)
        .join(Client, Case.client_id == Client.id)
    )

    if status:
        if status not in ["New", "In Follow-up", "Partially Paid", "Closed"]:
            raise HTTPException(status_code=400, detail="Invalid status filter")
        query = query.filter(Case.status == status)

    if sort_due_date:
        if sort_due_date == "asc":
            query = query.order_by(Case.due_date.asc())
        elif sort_due_date == "desc":
            query = query.order_by(Case.due_date.desc())
        else:
            raise HTTPException(status_code=400, detail="Invalid sort_due_date value")

    rows = query.all()
    results: List[CaseOut] = []
    for case, client_name in rows:
        results.append(
            CaseOut(
                id=case.id,
                client_id=case.client_id,
                client_name=client_name,
                invoice_number=case.invoice_number,
                invoice_amount=case.invoice_amount,
                invoice_date=case.invoice_date,
                due_date=case.due_date,
                status=case.status,
                last_follow_up_notes=case.last_follow_up_notes,
            )
        )
    return results


@app.get("/cases/{case_id}", response_model=CaseOut)
def get_case(case_id: int, db: Session = Depends(get_db)):
    row = (
        db.query(Case, Client.client_name)
        .join(Client, Case.client_id == Client.id)
        .filter(Case.id == case_id)
        .first()
    )
    if not row:
        raise HTTPException(status_code=404, detail="Case not found")
    case, client_name = row
    return CaseOut(
        id=case.id,
        client_id=case.client_id,
        client_name=client_name,
        invoice_number=case.invoice_number,
        invoice_amount=case.invoice_amount,
        invoice_date=case.invoice_date,
        due_date=case.due_date,
        status=case.status,
        last_follow_up_notes=case.last_follow_up_notes,
    )


@app.patch("/cases/{case_id}", response_model=CaseOut)
def update_case(case_id: int, payload: CaseUpdate, db: Session = Depends(get_db)):
    db_case = db.query(Case).filter(Case.id == case_id).first()
    if not db_case:
        raise HTTPException(status_code=404, detail="Case not found")

    data = payload.dict(exclude_unset=True)
    if "status" in data:
        db_case.status = data["status"]
    if "last_follow_up_notes" in data:
        db_case.last_follow_up_notes = data["last_follow_up_notes"]

    db.commit()
    db.refresh(db_case)

    client = db.query(Client).filter(Client.id == db_case.client_id).first()

    return CaseOut(
        id=db_case.id,
        client_id=db_case.client_id,
        client_name=client.client_name if client else "",
        invoice_number=db_case.invoice_number,
        invoice_amount=db_case.invoice_amount,
        invoice_date=db_case.invoice_date,
        due_date=db_case.due_date,
        status=db_case.status,
        last_follow_up_notes=db_case.last_follow_up_notes,
    )


