import Setting from './Setting'
import Dashboard from './Dashboard'
import Setup from './Setup'
import Settings from './Settings'
import Notification from './Notification'
import DataProcessingJob from './DataProcessingJob'
import AuditLog from './AuditLog'
import Export from './Export'
import File from './File'
import Patient from './Patient'
import Assistant from './Assistant'
import QrCode from './QrCode'
import Doctor from './Doctor'
import Appointment from './Appointment'
import Clinical from './Clinical'
import Room from './Room'
import Billing from './Billing'
import Reminder from './Reminder'
import Feedback from './Feedback'
import User from './User'
import Role from './Role'
import Clinic from './Clinic'
import Backup from './Backup'
import Developer from './Developer'

const Controllers = {
    Setting: Object.assign(Setting, Setting),
    Dashboard: Object.assign(Dashboard, Dashboard),
    Setup: Object.assign(Setup, Setup),
    Settings: Object.assign(Settings, Settings),
    Notification: Object.assign(Notification, Notification),
    DataProcessingJob: Object.assign(DataProcessingJob, DataProcessingJob),
    AuditLog: Object.assign(AuditLog, AuditLog),
    Export: Object.assign(Export, Export),
    File: Object.assign(File, File),
    Patient: Object.assign(Patient, Patient),
    Assistant: Object.assign(Assistant, Assistant),
    QrCode: Object.assign(QrCode, QrCode),
    Doctor: Object.assign(Doctor, Doctor),
    Appointment: Object.assign(Appointment, Appointment),
    Clinical: Object.assign(Clinical, Clinical),
    Room: Object.assign(Room, Room),
    Billing: Object.assign(Billing, Billing),
    Reminder: Object.assign(Reminder, Reminder),
    Feedback: Object.assign(Feedback, Feedback),
    User: Object.assign(User, User),
    Role: Object.assign(Role, Role),
    Clinic: Object.assign(Clinic, Clinic),
    Backup: Object.assign(Backup, Backup),
    Developer: Object.assign(Developer, Developer),
}

export default Controllers