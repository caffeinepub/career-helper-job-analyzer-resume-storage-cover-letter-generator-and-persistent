import Array "mo:core/Array";
import Nat "mo:core/Nat";
import List "mo:core/List";
import Order "mo:core/Order";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Storage "blob-storage/Storage";

import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";
import Migration "migration";

(with migration = Migration.run)
actor {
  // Bootstrap authorization system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  include MixinStorage();

  module JobEntry {
    public func compareByCompanyTitle(job1 : JobEntry, job2 : JobEntry) : Order.Order {
      switch (Text.compare(job1.company, job2.company)) {
        case (#equal) { Text.compare(job1.title, job2.title) };
        case (order) { order };
      };
    };
  };

  type WorkExperience = {
    position : Text;
    company : Text;
    startDate : Text;
    endDate : Text;
    description : Text;
    skills : [Text];
  };

  type Education = {
    institution : Text;
    degree : Text;
    fieldOfStudy : Text;
    startDate : Text;
    endDate : Text;
  };

  type ContactInfo = {
    name : Text;
    email : Text;
    phone : Text;
    linkedin : Text;
    address : Text;
  };

  // New type to store resume file metadata
  type ResumeFile = {
    file : Storage.ExternalBlob;
    filename : Text;
    mimeType : Text;
  };

  type Profile = {
    contactInfo : ContactInfo;
    summary : Text;
    skills : [Text];
    workHistory : [WorkExperience];
    education : [Education];
    resumeText : Text;
    resumeFile : ?ResumeFile;
    timestamp : Int;
  };

  type JobEntry = {
    id : Nat;
    company : Text;
    title : Text;
    skills : [Text];
    responsibilities : Text;
    seniority : Text;
    description : Text;
    analysis : JobAnalysis;
    postingText : Text;
    postingFile : ?Storage.ExternalBlob;
    timestamp : Int;
  };

  type JobAnalysis = {
    keySkills : [Text];
    keywords : [Text];
    responsibilities : [Text];
    seniority : Text;
    roleType : Text;
  };

  type ResumeAlignmentTips = {
    missingKeywords : [Text];
    weakKeywords : [Text];
    sectionSuggestions : [SectionSuggestion];
    bulletRewriteSuggestions : [BulletRewriteSuggestion];
  };

  type SectionSuggestion = {
    section : Text;
    suggestion : Text;
  };

  type BulletRewriteSuggestion = {
    originalBullet : Text;
    rewrittenBullet : Text;
  };

  type CoverLetter = {
    id : Nat;
    jobId : Nat;
    intro : Text;
    body : Text;
    closing : Text;
    tailoredSkills : [Text];
    companyTitle : Text;
    profileHighlights : Text;
    fullText : Text;
    timestamp : Int;
  };

  type ChatMessage = {
    id : Nat;
    sessionId : Nat;
    sender : Text;
    content : Text;
    timestamp : Int;
    isUser : Bool;
  };

  type ChatSession = {
    id : Nat;
    name : Text;
    messages : [ChatMessage];
    timestamp : Int;
  };

  type Document = {
    id : Nat;
    user : Principal;
    name : Text;
    description : Text;
    fileReference : Storage.ExternalBlob;
    timestamp : Int;
  };

  public type UserProfile = {
    name : Text;
    hasCreatedProfile : Bool;
  };

  // Storage
  let profiles = Map.empty<Principal, Profile>();
  let usersWithProfiles = List.empty<Principal>();
  let jobEntries = Map.empty<Principal, Map.Map<Nat, JobEntry>>();
  let coverLetters = Map.empty<Principal, Map.Map<Nat, CoverLetter>>();
  let chatSessions = Map.empty<Principal, Map.Map<Nat, ChatSession>>();
  let uploadedDocuments = Map.empty<Principal, Map.Map<Nat, Document>>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  var lastDocumentId = 0;
  var lastJobEntryId = 0;
  var lastCoverLetterId = 0;
  var lastChatSessionId = 0;

  // Required user profile functions for frontend
  // Allow any authenticated user (including new users) to read their own profile
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    // Anonymous principals are guests and cannot have profiles
    if (caller.isAnonymous()) {
      return null;
    };
    
    // Return existing profile or create a minimal default one for new users
    switch (userProfiles.get(caller)) {
      case (?profile) { ?profile };
      case (null) {
        // Return a default profile for authenticated users who haven't created one yet
        ?{
          name = "";
          hasCreatedProfile = false;
        };
      };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    // Anonymous principals cannot access profiles
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access profiles");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    
    switch (userProfiles.get(user)) {
      case (?profile) { ?profile };
      case (null) {
        // Return default profile for authenticated users
        if (not user.isAnonymous()) {
          ?{
            name = "";
            hasCreatedProfile = false;
          };
        } else {
          null;
        };
      };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    // Anonymous principals cannot save profiles
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot save profiles");
    };
    
    // Any authenticated user can save their own profile
    userProfiles.add(caller, profile);
  };

  // Profile Management
  public shared ({ caller }) func saveProfile(profile : Profile) : async () {
    // Anonymous principals cannot save profiles
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot save profiles");
    };
    
    profiles.add(caller, profile);

    if (not usersWithProfiles.toArray().any(func(x) { x == caller })) {
      usersWithProfiles.add(caller);
    };

    // Update hasCreatedProfile in userProfile
    let userProfile = {
      name = profile.contactInfo.name;
      hasCreatedProfile = true;
    };
    userProfiles.add(caller, userProfile);
  };

  public query ({ caller }) func getProfile(user : Principal) : async Profile {
    // Anonymous principals cannot access profiles
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access profiles");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (profiles.get(user)) {
      case (null) {
        Runtime.trap("User does not exist");
      };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func updateProfile(profile : Profile) : async () {
    // Anonymous principals cannot update profiles
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot update profiles");
    };
    
    if (not profiles.containsKey(caller)) {
      Runtime.trap("Profile does not exist. Please save a new profile.");
    };
    profiles.add(caller, profile);
  };

  public query ({ caller }) func getAllProfiles() : async [Profile] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all profiles");
    };
    profiles.values().toArray();
  };

  public query ({ caller }) func getAllProfilesWithContactInfo() : async [(Profile, ContactInfo)] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all profiles");
    };
    profiles.values().toArray().map(func(profile) { (profile, profile.contactInfo) });
  };

  // Document Management
  public shared ({ caller }) func uploadDocument(name : Text, description : Text, fileReference : Storage.ExternalBlob) : async Document {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot upload documents");
    };
    
    if (name.isEmpty()) {
      Runtime.trap("Document name cannot be empty");
    };
    let document : Document = {
      id = lastDocumentId;
      user = caller;
      name;
      description;
      fileReference;
      timestamp = Time.now();
    };

    switch (uploadedDocuments.get(caller)) {
      case (null) {
        let userDocs = Map.empty<Nat, Document>();
        userDocs.add(document.id, document);
        uploadedDocuments.add(caller, userDocs);
      };
      case (?userDocs) {
        if (userDocs.containsKey(document.id)) {
          Runtime.trap("Document already exists");
        };
        userDocs.add(document.id, document);
      };
    };

    lastDocumentId += 1;
    document;
  };

  public query ({ caller }) func getDocument(id : Nat) : async Document {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access documents");
    };
    
    switch (uploadedDocuments.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized access attempt");
      };
      case (?userDocs) {
        switch (userDocs.get(id)) {
          case (null) {
            Runtime.trap("Document does not exist");
          };
          case (?document) { document };
        };
      };
    };
  };

  public query ({ caller }) func getUserDocuments(user : Principal) : async [Document] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access documents");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own documents");
    };
    switch (uploadedDocuments.get(user)) {
      case (null) { [] };
      case (?userDocs) {
        userDocs.values().toArray();
      };
    };
  };

  public shared ({ caller }) func deleteDocument(id : Nat) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot delete documents");
    };
    
    switch (uploadedDocuments.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized access attempt");
      };
      case (?userDocs) {
        if (not userDocs.containsKey(id)) {
          Runtime.trap("Document does not exist");
        };
        userDocs.remove(id);
        if (userDocs.isEmpty()) {
          uploadedDocuments.remove(caller);
        };
      };
    };
  };

  public query ({ caller }) func getDocumentsCountByUser(user : Principal) : async Nat {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access document counts");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own document count");
    };
    switch (uploadedDocuments.get(user)) {
      case (null) { 0 };
      case (?userDocs) {
        userDocs.size();
      };
    };
  };

  public shared ({ caller }) func deleteFile(_ : Storage.ExternalBlob) : async () {
    Runtime.trap("Not implemented");
  };

  // Job Posting Management
  public shared ({ caller }) func createJobEntry(company : Text, title : Text, skills : [Text], responsibilities : Text, seniority : Text, description : Text, postingText : Text, postingFile : ?Storage.ExternalBlob) : async JobEntry {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot create job entries");
    };
    
    if (title.isEmpty()) {
      Runtime.trap("Job title cannot be empty");
    };
    let jobEntry : JobEntry = {
      id = lastJobEntryId;
      company;
      title;
      skills;
      responsibilities;
      seniority;
      description;
      analysis = analyzeJobPosting(skills, responsibilities, seniority);
      postingText;
      postingFile;
      timestamp = Time.now();
    };

    switch (jobEntries.get(caller)) {
      case (null) {
        let userJobs = Map.empty<Nat, JobEntry>();
        userJobs.add(jobEntry.id, jobEntry);
        jobEntries.add(caller, userJobs);
      };
      case (?userJobs) {
        if (userJobs.containsKey(jobEntry.id)) {
          Runtime.trap("Job entry already exists");
        };
        userJobs.add(jobEntry.id, jobEntry);
      };
    };

    lastJobEntryId += 1;
    jobEntry;
  };

  public query ({ caller }) func getJobEntry(id : Nat) : async JobEntry {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access job entries");
    };
    
    switch (jobEntries.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized access attempt");
      };
      case (?userJobs) {
        switch (userJobs.get(id)) {
          case (null) {
            Runtime.trap("Job entry does not exist");
          };
          case (?jobEntry) { jobEntry };
        };
      };
    };
  };

  public query ({ caller }) func getUserJobEntries(user : Principal) : async [JobEntry] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access job entries");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own job entries");
    };
    switch (jobEntries.get(user)) {
      case (null) { [] };
      case (?userJobs) {
        userJobs.values().toArray();
      };
    };
  };

  public query ({ caller }) func getAllJobEntriesByUser(user : Principal) : async [JobEntry] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access job entries");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own job entries");
    };
    switch (jobEntries.get(user)) {
      case (null) { [] };
      case (?userJobs) {
        userJobs.values().toArray().sort(JobEntry.compareByCompanyTitle);
      };
    };
  };

  // Cover Letter Generation
  public shared ({ caller }) func createCoverLetter(jobId : Nat, intro : Text, body : Text, closing : Text, tailoredSkills : [Text], companyTitle : Text, profileHighlights : Text, fullText : Text) : async CoverLetter {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot create cover letters");
    };
    
    if (companyTitle.isEmpty()) {
      Runtime.trap("Company and title cannot be empty");
    };
    let coverLetter : CoverLetter = {
      id = lastCoverLetterId;
      jobId;
      intro;
      body;
      closing;
      tailoredSkills;
      companyTitle;
      profileHighlights;
      fullText;
      timestamp = Time.now();
    };

    switch (coverLetters.get(caller)) {
      case (null) {
        let userLetters = Map.empty<Nat, CoverLetter>();
        userLetters.add(coverLetter.id, coverLetter);
        coverLetters.add(caller, userLetters);
      };
      case (?userLetters) {
        if (userLetters.containsKey(coverLetter.id)) {
          Runtime.trap("Cover letter already exists");
        };
        userLetters.add(coverLetter.id, coverLetter);
      };
    };

    lastCoverLetterId += 1;
    coverLetter;
  };

  public query ({ caller }) func getCoverLetter(id : Nat) : async CoverLetter {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access cover letters");
    };
    
    switch (coverLetters.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized access attempt");
      };
      case (?userLetters) {
        switch (userLetters.get(id)) {
          case (null) {
            Runtime.trap("Cover letter does not exist");
          };
          case (?coverLetter) { coverLetter };
        };
      };
    };
  };

  public query ({ caller }) func getUserCoverLetters(user : Principal) : async [CoverLetter] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access cover letters");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own cover letters");
    };
    switch (coverLetters.get(user)) {
      case (null) { [] };
      case (?userLetters) {
        userLetters.values().toArray();
      };
    };
  };

  public query ({ caller }) func getAllCoverLettersByUser(user : Principal) : async [CoverLetter] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access cover letters");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own cover letters");
    };
    switch (coverLetters.get(user)) {
      case (null) { [] };
      case (?userLetters) {
        userLetters.values().toArray();
      };
    };
  };

  // Chatbot Management
  public shared ({ caller }) func createChatSession(name : Text, messages : [ChatMessage]) : async ChatSession {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot create chat sessions");
    };
    
    if (name.isEmpty()) {
      Runtime.trap("Session name cannot be empty");
    };
    let chatSession : ChatSession = {
      id = lastChatSessionId;
      name;
      messages;
      timestamp = Time.now();
    };

    switch (chatSessions.get(caller)) {
      case (null) {
        let userSessions = Map.empty<Nat, ChatSession>();
        userSessions.add(chatSession.id, chatSession);
        chatSessions.add(caller, userSessions);
      };
      case (?userSessions) {
        if (userSessions.containsKey(chatSession.id)) {
          Runtime.trap("Chat session already exists");
        };
        userSessions.add(chatSession.id, chatSession);
      };
    };

    lastChatSessionId += 1;
    chatSession;
  };

  public query ({ caller }) func getChatSession(id : Nat) : async ChatSession {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access chat sessions");
    };
    
    switch (chatSessions.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized access attempt");
      };
      case (?userSessions) {
        switch (userSessions.get(id)) {
          case (null) {
            Runtime.trap("Chat session does not exist");
          };
          case (?chatSession) { chatSession };
        };
      };
    };
  };

  public query ({ caller }) func getUserChatSessions(user : Principal) : async [ChatSession] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access chat sessions");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own chat sessions");
    };
    switch (chatSessions.get(user)) {
      case (null) { [] };
      case (?userSessions) {
        userSessions.values().toArray();
      };
    };
  };

  public query ({ caller }) func getAllChatSessionsByUser(user : Principal) : async [ChatSession] {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: Anonymous users cannot access chat sessions");
    };
    
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own chat sessions");
    };
    switch (chatSessions.get(user)) {
      case (null) { [] };
      case (?userSessions) {
        userSessions.values().toArray();
      };
    };
  };

  // Helper Functions
  func analyzeJobPosting(skills : [Text], responsibilities : Text, seniority : Text) : JobAnalysis {
    {
      keySkills = skills;
      keywords = skills;
      responsibilities = [responsibilities];
      seniority;
      roleType = seniority;
    };
  };
};
