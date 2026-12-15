import PatientController from './PatientController'
import PatientMatchReviewController from './PatientMatchReviewController'
import ReminderPreferenceController from './ReminderPreferenceController'

const Patient = {
    PatientController: Object.assign(PatientController, PatientController),
    PatientMatchReviewController: Object.assign(PatientMatchReviewController, PatientMatchReviewController),
    ReminderPreferenceController: Object.assign(ReminderPreferenceController, ReminderPreferenceController),
}

export default Patient