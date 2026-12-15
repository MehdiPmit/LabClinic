import LocaleController from './LocaleController'
import AppearanceController from './AppearanceController'
import NotificationPreferenceController from './NotificationPreferenceController'
import SettingController from './SettingController'
import MailSettingController from './MailSettingController'
import StorageSettingController from './StorageSettingController'

const Setting = {
    LocaleController: Object.assign(LocaleController, LocaleController),
    AppearanceController: Object.assign(AppearanceController, AppearanceController),
    NotificationPreferenceController: Object.assign(NotificationPreferenceController, NotificationPreferenceController),
    SettingController: Object.assign(SettingController, SettingController),
    MailSettingController: Object.assign(MailSettingController, MailSettingController),
    StorageSettingController: Object.assign(StorageSettingController, StorageSettingController),
}

export default Setting