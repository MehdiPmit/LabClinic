import general from './general'
import clinic from './clinic'
import mail from './mail'
import notifications from './notifications'
import audit from './audit'
import storage from './storage'
import backup from './backup'
import appearance from './appearance'
import developer from './developer'

const settings = {
    general: Object.assign(general, general),
    clinic: Object.assign(clinic, clinic),
    mail: Object.assign(mail, mail),
    notifications: Object.assign(notifications, notifications),
    audit: Object.assign(audit, audit),
    storage: Object.assign(storage, storage),
    backup: Object.assign(backup, backup),
    appearance: Object.assign(appearance, appearance),
    developer: Object.assign(developer, developer),
}

export default settings