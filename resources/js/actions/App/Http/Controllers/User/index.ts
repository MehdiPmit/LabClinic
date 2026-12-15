import UserController from './UserController'
import InvitationController from './InvitationController'

const User = {
    UserController: Object.assign(UserController, UserController),
    InvitationController: Object.assign(InvitationController, InvitationController),
}

export default User