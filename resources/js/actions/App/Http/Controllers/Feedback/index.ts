import FeedbackController from './FeedbackController'
import DoctorReviewController from './DoctorReviewController'
import ComplaintController from './ComplaintController'

const Feedback = {
    FeedbackController: Object.assign(FeedbackController, FeedbackController),
    DoctorReviewController: Object.assign(DoctorReviewController, DoctorReviewController),
    ComplaintController: Object.assign(ComplaintController, ComplaintController),
}

export default Feedback