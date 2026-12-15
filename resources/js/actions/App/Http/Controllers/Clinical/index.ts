import ConsultationController from './ConsultationController'
import MedicineController from './MedicineController'
import PrescriptionController from './PrescriptionController'
import MedicationScheduleController from './MedicationScheduleController'
import PatientReportController from './PatientReportController'
import FollowUpController from './FollowUpController'

const Clinical = {
    ConsultationController: Object.assign(ConsultationController, ConsultationController),
    MedicineController: Object.assign(MedicineController, MedicineController),
    PrescriptionController: Object.assign(PrescriptionController, PrescriptionController),
    MedicationScheduleController: Object.assign(MedicationScheduleController, MedicationScheduleController),
    PatientReportController: Object.assign(PatientReportController, PatientReportController),
    FollowUpController: Object.assign(FollowUpController, FollowUpController),
}

export default Clinical