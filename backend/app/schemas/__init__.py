from .analytics import AnalyticsPlatformStats, UserDistributionStats, MonthlyTrend
from .application import ApplicationCreate, ApplicationUpdate, ApplicationOut, ApplicationStageHistoryOut
from .auth import SignupRequest, LoginRequest, TokenResponse, ForgotPasswordRequest, ResetPasswordRequest, GoogleLoginRequest, EmailOTPSendRequest, EmailOTPVerifyRequest, EmailOTPVerifyResponse
from .cms import CMSPageCreate, CMSPageUpdate, CMSPageOut, CMSAssetCreate, CMSAssetOut
from .communication import MessageCreate, MessageOut, ConversationCreate, ConversationMessageCreate, ConversationMessageOut, ConversationOut
from .interview import InterviewOut, InterviewFeedbackCreate, InterviewFeedbackOut, CandidateAvailabilityCreate, CandidateAvailabilityOut, InterviewSlotCreate, InterviewSlotOut, RescheduleRequest, RescheduleOut
from .job import JobCreate, JobUpdate, JobOut, JobPublicView, ScrapedJobOut
from .notification import NotificationOut, NotificationPreferenceOut, NotificationPreferenceUpdate
from .organization import CompanyCreate, CompanyOut, CompanyUpdate, OrganizationUserOut
from .profile import ProfileOut, ProfileUpdate, ResumeOut, CandidateProfileOut, CandidateProfileUpdate
from .project import ProjectCreate, ProjectUpdate, ProjectOut, ProjectTaskCreate, ProjectTaskUpdate, ProjectTaskOut, TaskSubmissionCreate, TaskSubmissionUpdate, TaskSubmissionOut
from .security import LoginAttemptOut, AuditLogOut, SecuritySummary
from .user import UserOut, UserUpdate, UserActivityOut
from .webinar import WebinarCreate, WebinarUpdate, WebinarOut, WebinarRegistrationOut
from .offer import OfferLetterCreate, OfferLetterResponse, OfferLetterOut

UserOut.model_rebuild()
UserActivityOut.model_rebuild()
TokenResponse.model_rebuild()
TaskSubmissionOut.model_rebuild()
ApplicationOut.model_rebuild()
JobOut.model_rebuild()
InterviewFeedbackOut.model_rebuild()
CandidateAvailabilityOut.model_rebuild()
CandidateProfileOut.model_rebuild()
ScrapedJobOut.model_rebuild()
OfferLetterOut.model_rebuild()
ConversationOut.model_rebuild()
ConversationMessageOut.model_rebuild()
InterviewSlotOut.model_rebuild()