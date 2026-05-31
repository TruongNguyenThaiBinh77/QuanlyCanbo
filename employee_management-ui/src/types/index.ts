export interface Employee {
  id: string;
  fullName: string;
  employeeCode?: string;
  dateOfBirth: string;
  hometown: string;
  currentAddress: string;
  permanentAddress: string;
  identityCardNumber: string;
  identityCardIssueDate: string;
  identityCardIssuePlace: string;
  joinAgencyDate: string;
  joinPartyDateReserve: string;
  joinPartyDateOfficial: string;
  educationLevel: string;
  professionalQualification: string;
  politicalTheory: string;
  phoneNumber?: string;
  email?: string;
  gender?: string;
  workGroup?: string;
  positionName?: string;
  titleName?: string;
  workStatus?: string;
  residentialRegistration?: string;
  currentResidence?: string;
  joinDepartmentDate?: string;
  nationality?: string;
  ethnicGroup?: string;
  religion?: string;
  currentSalary?: number;
  bankAccountNumber?: string;
  bankName?: string;
  image?: string;
  workHistories?: WorkHistory[];
  decisionHistories?: DecisionHistory[];
  evaluationHistories?: EvaluationHistory[];
  familyRelationships?: FamilyRelationship[];
  salaryHistories?: SalaryHistory[];
  trainingHistories?: TrainingHistory[];
  attachments?: Attachment[];
  ranks?: EmployeeRank[];
  positions?: EmployeePosition[];
  titles?: EmployeeTitle[];
  achievements?: EmployeeAchievement[];
  disciplines?: EmployeeDiscipline[];
  
  // Các trường bổ sung theo mẫu PC01
  otherNames?: string;
  placeOfBirth?: string;
  familyBackground?: string;
  preRecruitmentOccupation?: string;
  recruitmentDate?: string;
  recruitmentAgency?: string;
  recruitmentLocation?: string;
  revolutionJoinDate?: string;
  partyCardNumber?: string;
  politicalOrganizationJoinDate?: string;
  militaryEnlistmentDate?: string;
  militaryDischargeDate?: string;
  highestMilitaryRank?: string;
  currentPartyCommittee?: string;
  concurrentPartyCommittee?: string;
  partyPosition?: string;
  unionPosition?: string;
  governmentPosition?: string;
  concurrentPosition?: string;
  positionAllowance?: string;
  currentTitle?: string;
  titleCategory?: string;
  titleAppointmentDate?: string;
  titleDecisionNumber?: string;
  mainCurrentJob?: string;
  civilServantCategory?: string;
  civilServantCategoryCode?: string;
  awardedTitle?: string;
  forte?: string;
  longestJob?: string;
  healthStatus?: string;
  height?: number;
  weight?: number;
  bloodGroup?: string;
  healthInsuranceNumber?: string;
  woundedSoldierType?: string;
  martyrFamily?: string;
  highestDegree?: string;
  academicRank?: string;
  major?: string;
  foreignLanguage?: string;
  itSkill?: string;
  historicalArrested?: string;
  historicalOldRegime?: string;
  foreignTravel?: string;
  foreignOrganization?: string;
  foreignRelatives?: string;
  familyMainIncome?: string;
  otherIncomeSources?: string;
  selfBuiltHouse?: string;
  grantedLand?: string;
  businessLand?: string;
  
  createdAt: string;
  updatedAt: string;
}

export interface Attachment {
  id: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadDate: string;
  documentType: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkHistory {
  id: string;
  position?: string;
  title?: string;
  department?: string;
  jobDescription?: string;
  startDate?: string;
  endDate?: string;
  isDeleted?: boolean;
}

export interface FamilyRelationship {
  id: string;
  relationType?: string;
  relationshipGroup?: string;
  fullName?: string;
  birthYear?: number;
  occupation?: string;
  residence?: string;
  isDeleted?: boolean;
}

export interface SalaryHistory {
  id: string;
  effectiveDate?: string;
  salaryCoefficient?: number;
  salaryLevel?: string;
  allowances?: string;
  isDeleted?: boolean;
}

export interface TrainingHistory {
  id: string;
  courseName?: string;
  trainingInstitution?: string;
  startDate?: string;
  endDate?: string;
  studyMode?: string;
  certificate?: string;
  isDeleted?: boolean;
}

export interface DecisionHistory {
  id: string;
  type?: string;
  decisionNumber?: string;
  signedDate?: string;
  effectiveMonthYear?: string;
  isDeleted?: boolean;
}

export interface EvaluationHistory {
  id: string;
  year?: number;
  type?: string;
  classification?: string;
  note?: string;
  isDeleted?: boolean;
}

export interface EmployeeRank {
  id: string;
  rankName: string;
  assignmentMonthYear: string;
  decisionNumber: string;
  decisionDate: string;
}

export interface EmployeePosition {
  id: string;
  positionName: string;
  appointmentMonthYear: string;
  decisionNumber: string;
  decisionDate: string;
}

export interface EmployeeTitle {
  id: string;
  titleName: string;
  appointmentMonthYear: string;
  decisionNumber: string;
  decisionDate: string;
}

export interface EmployeeAchievement {
  id: string;
  employeeClassification?: string;
  partyMemberYear?: number;
  awardTitle?: string;
  awardYear?: number;
  commendation?: string;
  discipline?: string;
  otherNotes?: string;
  isDeleted?: boolean;
  // Phân loại cán bộ (3 năm gần nhất)
  staffClassification2023?: string;
  staffClassification2024?: string;
  staffClassification2025?: string;
  // Phân loại Đảng viên (3 năm gần nhất)
  partyClassification2023?: string;
  partyClassification2024?: string;
  partyClassification2025?: string;
}


export interface EmployeeDiscipline {
  id: string;
  disciplineType?: string;
  disciplineTitle?: string;
  disciplineYear?: number;
  reason?: string;
  isDeleted?: boolean;
}

export interface EmployeeRequest {
  fullName: string;
  employeeCode?: string;
  dateOfBirth?: string;
  hometown?: string;
  currentAddress?: string;
  permanentAddress?: string;
  identityCardNumber?: string;
  identityCardIssueDate?: string;
  identityCardIssuePlace?: string;
  joinAgencyDate?: string;
  joinPartyDateReserve?: string;
  joinPartyDateOfficial?: string;
  educationLevel?: string;
  professionalQualification?: string;
  politicalTheory?: string;
  phoneNumber?: string;
  email?: string;
  gender?: string;
  nationality?: string;
  ethnicGroup?: string;
  religion?: string;
  currentSalary?: number;
  bankAccountNumber?: string;
  bankName?: string;
  workGroup?: string;
  positionName?: string;
  titleName?: string;
  workStatus?: string;
  residentialRegistration?: string;
  currentResidence?: string;
  joinDepartmentDate?: string;
  
  // Các trường bổ sung theo mẫu PC01
  otherNames?: string;
  placeOfBirth?: string;
  familyBackground?: string;
  preRecruitmentOccupation?: string;
  recruitmentDate?: string;
  recruitmentAgency?: string;
  recruitmentLocation?: string;
  revolutionJoinDate?: string;
  partyCardNumber?: string;
  politicalOrganizationJoinDate?: string;
  militaryEnlistmentDate?: string;
  militaryDischargeDate?: string;
  highestMilitaryRank?: string;
  currentPartyCommittee?: string;
  concurrentPartyCommittee?: string;
  partyPosition?: string;
  unionPosition?: string;
  governmentPosition?: string;
  concurrentPosition?: string;
  positionAllowance?: string;
  currentTitle?: string;
  titleCategory?: string;
  titleAppointmentDate?: string;
  titleDecisionNumber?: string;
  mainCurrentJob?: string;
  civilServantCategory?: string;
  civilServantCategoryCode?: string;
  awardedTitle?: string;
  forte?: string;
  longestJob?: string;
  healthStatus?: string;
  height?: number;
  weight?: number;
  bloodGroup?: string;
  healthInsuranceNumber?: string;
  woundedSoldierType?: string;
  martyrFamily?: string;
  highestDegree?: string;
  academicRank?: string;
  major?: string;
  foreignLanguage?: string;
  itSkill?: string;
  historicalArrested?: string;
  historicalOldRegime?: string;
  foreignTravel?: string;
  foreignOrganization?: string;
  foreignRelatives?: string;
  familyMainIncome?: string;
  otherIncomeSources?: string;
  selfBuiltHouse?: string;
  grantedLand?: string;
  businessLand?: string;
}

export interface PageResponse<T> {
  content: T[];
  pageable: {
    pageNumber: number;
    pageSize: number;
  };
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
