import patientAssistant from './patient-assistant'
import settings from './settings'

const admin = {
    patientAssistant: Object.assign(patientAssistant, patientAssistant),
    settings: Object.assign(settings, settings),
}

export default admin