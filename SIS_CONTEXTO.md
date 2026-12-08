# KALAHARI FAMILY
## MASTER BUILD SPECIFICATION
### AI-First Family, Household & Operations Management Platform

---

# 1. PRODUCT NAME

**Kalahari Family**

Primary AI interface:

**Kalahari Coach**

Core long-term memory layer:

**Kalahari Memory**

Secure document layer:

**Kalahari Vault**

Operational workflow layer:

**Kalahari Workflows**

User attention/approval layer:

**Kalahari Action Center**

Future education integration:

**Kalahari Learning Center**, powered by the separate SkillQuest AI platform.

---

# 2. PRIMARY PRODUCT OBJECTIVE

Build a secure, mobile-first, AI-first private operations platform that manages the long-term administrative and operational needs of a family household and its associated properties, businesses, school administration, workers/service providers, assets, finances, documents, transportation, safety, maintenance and projects.

The platform must dramatically reduce administrative work rather than create additional bureaucracy.

The primary way ordinary users interact with Kalahari Family must be through conversational interaction with **Kalahari Coach**, using:

- Typed conversation
- Voice notes
- Speech transcription
- AI-generated voice responses where practical
- Eventually real-time two-way voice conversation
- Photos
- Screenshots
- PDFs
- Scanned documents
- Receipts
- Other file uploads

Traditional screens, dashboards and forms must exist for detailed administration and correction, but users should not normally have to navigate complicated menus or manually complete long forms for common tasks.

The operating philosophy is:

> The app should do administrative work for people rather than create administrative work for people.

---

# 3. CRITICAL UX PRINCIPLE

For every feature ask:

**Does this save more time, effort, money, mistakes or headaches than it requires to maintain?**

If not:

1. automate it;
2. simplify it;
3. make it optional; or
4. do not build it.

Do not build complexity merely because it is technically possible.

---

# 4. PRIMARY INTERACTION MODEL

The normal user experience is:

## ASK KALAHARI COACH

The user tells the Coach what they need in natural language.

Examples:

- “I need 2,000 dobras tomorrow for chicken feed.”
- “The bathroom sink is leaking.”
- “Organize a trip to the city tomorrow.”
- “Upload this passport.”
- “Start the Portuguese citizenship registration for Matteo.”
- “What should I focus on today?”
- “What documents are expiring?”
- “Who owes money?”
- “What is blocking construction?”
- “Create a project to repair this.”
- “Record this receipt.”
- “What did we decide about the generator?”
- “Find the document we used for the last citizenship application.”
- “What do I still have to do today?”

The user should not need to know which module contains the function.

Kalahari Coach determines the appropriate workflow.

---

# 5. THREE PRIMARY WAYS USERS INTERACT

## 5.1 Kalahari Coach

Primary conversational interface.

Used to:

- ask questions;
- create records;
- organize workflows;
- search;
- upload documents;
- receive advice;
- complete tasks;
- request funds;
- approve actions;
- organize events;
- report problems;
- record expenses;
- manage documents;
- retrieve institutional memory.

## 5.2 Action Center

Shows only matters requiring attention.

Examples:

- approvals waiting;
- overdue tasks;
- critical issues;
- expiring documents;
- unresolved maintenance requests;
- pending reconciliations;
- upcoming important appointments;
- recommended actions.

## 5.3 Traditional Management Interface

Used mainly by administrators for:

- People
- Finance
- Projects
- Businesses
- Assets
- Documents
- School Administration
- Reports
- Settings
- Permissions
- Audit logs

---

# 6. KALAHARI COACH

Kalahari Coach is the central product.

It is not merely a chatbot.

It is a personalized AI advisor, administrative assistant, operational coordinator, workflow initiator and authorized search interface.

Every user has their own experience of Kalahari Coach based on:

- identity;
- roles;
- permissions;
- responsibilities;
- assigned people;
- businesses;
- projects;
- tasks;
- departments;
- documents;
- deadlines;
- historical patterns;
- relevant authorized family information.

The Coach must never reveal data that the user does not have permission to access.

All retrieval must be permission-filtered server-side before information reaches the AI model.

---

# 7. PROACTIVE COACHING

Kalahari Coach should proactively advise users.

Examples:

- “Your passport expires in five months. It may be a good time to start renewal.”
- “Your child has a follow-up vaccination approaching.”
- “The Mini Market has not completed a stock check recently.”
- “The chicken business has lower production this week.”
- “Tomorrow’s city trip does not yet have a confirmed driver.”
- “This critical issue has not been updated for two days.”
- “You have funds that were disbursed but not reconciled.”
- “Three important household documents expire within six months.”
- “You have several maintenance requests that can probably be combined into one city purchase.”

The Coach should act like a high-quality supervisor, consultant and advisor.

It should help users understand:

- what needs attention;
- what can wait;
- how to improve;
- what risks exist;
- which tasks should be prioritized;
- which activities can be combined;
- how to improve business performance;
- how to improve operational organization.

---

# 8. ANTI-ANNOYANCE RULE

The Coach must not overwhelm users.

It should not surface 25 minor reminders every morning.

The recommendation engine should consider:

- urgency;
- safety impact;
- deadline proximity;
- financial impact;
- operational impact;
- whether the user can act;
- whether another person already owns the issue;
- whether it was recently mentioned;
- whether meaningful progress has occurred.

Normally surface approximately 3–5 highest-value recommendations prominently.

Everything else can appear under:

**Other things to consider**

Users must be able to say:

- “I already did this.”
- “Remind me next month.”
- “Joel handles this now.”
- “This does not apply to me.”
- “Stop recommending this.”
- “Why are you telling me this?”

---

# 9. EXPLAINABLE RECOMMENDATIONS

The Coach must explain why it made a recommendation.

Example:

User:

“Why should I inspect the water tank?”

Coach:

“The last recorded inspection was eight days ago, the normal interval is three days, and yesterday’s maintenance note reported reduced water pressure.”

Recommendations must reference underlying authorized data wherever practical.

---

# 10. AI ACTION PRINCIPLE

Kalahari Coach may interpret and prepare actions.

Important actions must still be executed through deterministic workflows and permission rules.

Architecture:

**AI interpretation**
→
**structured workflow**
→
**validation**
→
**approval if required**
→
**database transaction**
→
**audit log**

The AI model itself must never be the authoritative database logic.

---

# 11. HUMAN CONFIRMATION

AI may infer:

- document type;
- category;
- person;
- expense classification;
- task/project distinction;
- location;
- business;
- likely workflow.

For meaningful financial, legal, medical, employment, disciplinary or identity-related actions:

**AI proposes → authorized human confirms → system records.**

Low-risk actions may later support configurable auto-confirmation.

---

# 12. VOICE-FIRST SUPPORT

From an early version users must be able to:

- record voice notes;
- send them to Kalahari Coach;
- receive transcription;
- receive AI response;
- create workflows from spoken instructions.

Design architecture so real-time voice conversation can later be added without restructuring the system.

Future voice mode:

User speaks naturally.

Coach responds naturally.

Conversation can initiate and complete workflows.

---

# 13. FUTURE MULTIMODAL ARCHITECTURE

Do not architect Kalahari around chat messages alone.

Create a generalized concept:

# OBSERVATION

An Observation may originate from:

- text;
- voice recording;
- transcript;
- photo;
- video;
- uploaded document;
- system event;
- device;
- sensor;
- connected service;
- future wearable;
- AI-generated observation requiring verification.

Potential fields:

- observation_id
- organization_id
- source_type
- creator_user_id
- subject_person_ids
- related_location_id
- timestamp
- captured_at
- content
- transcript
- original_file_id
- sensitivity
- confidence
- AI summary
- linked entities
- provenance
- retention class

This provides future compatibility with wearable AI devices and multimodal inputs without requiring major redesign.

---

# 14. KALAHARI MEMORY

Kalahari Memory is the permission-controlled institutional memory of the household and related operations.

It can contain:

- decisions;
- documents;
- transactions;
- events;
- project history;
- maintenance history;
- important observations;
- meeting results;
- approved voice-derived records;
- photographs;
- agreements;
- business history;
- administrative processes;
- user-approved long-term records.

Users should be able to ask:

- “When did this pump last break?”
- “Who repaired this vehicle?”
- “What did we agree with Pierre?”
- “How did we register the older child’s citizenship?”
- “Where is the warranty?”
- “What did this business spend on feed last year?”
- “When did this construction problem first appear?”

---

# 15. MEMORY MUST HAVE PROVENANCE

Important AI answers should be traceable.

If the Coach states:

“We agreed to pay 5,000 STN.”

The user should be able to see:

- source;
- date;
- meeting;
- agreement;
- uploaded document;
- transcript where permitted;
- related transaction;
- confidence.

The system must distinguish:

**Recorded fact**

from:

**AI interpretation**

from:

**Unverified claim**

Never silently convert uncertain AI inference into historical fact.

---

# 16. RECORD MINIMIZATION & SAFE LONG-TERM MEMORY

The system must not indiscriminately preserve everything users say.

Normal conversation may be temporary.

Kalahari Coach should extract operationally useful durable records.

Example:

A ten-minute conversation may produce only:

- Decision
- Task
- Project
- Critical Issue
- Financial transaction
- Agreement
- Follow-up

Raw conversation does not automatically need permanent retention.

The objective is:

> Remember what the organization needs to function and learn while avoiding unnecessary conversational noise.

---

# 17. RECORD INTEGRITY

The application must never intentionally:

- falsify;
- materially distort;
- conceal;
- fabricate;
- rewrite material facts merely to improve appearances.

However, records should avoid:

- gossip;
- insults;
- speculation;
- emotionally loaded characterizations;
- unnecessary intimate information;
- irrelevant private conversations;
- subjective judgments.

Permanent records should favor:

- factual observations;
- dates;
- amounts;
- decisions;
- responsibilities;
- documented agreements;
- operational outcomes.

Where appropriate distinguish:

- reported;
- observed;
- confirmed;
- disputed;
- unresolved.

---

# 18. RETENTION CLASSES

Support configurable retention categories.

Examples:

## Temporary Conversation
Short retention.

## Operational Record
Long-term.

## Financial Record
Retention based on policy/legal need.

## Identity Document
Long-term while active + archive.

## Health Record
Restricted and retention-controlled.

## Sensitive Household Record
Highly restricted.

## Audit Record
Protected from normal deletion.

Raw audio/transcripts should not automatically become permanent institutional memory.

---

# 19. CORE DATA OBJECTS

Avoid dozens of disconnected systems.

Build around reusable core objects.

Primary core objects:

1. Person
2. User Account
3. Role
4. Permission
5. Location
6. Department
7. Business
8. Event
9. Task
10. Project
11. Critical Issue
12. Request
13. Approval
14. Financial Transaction
15. Account/Ledger
16. Document
17. Process/Case
18. Maintenance Request
19. Asset
20. Inventory Item
21. Meeting
22. Decision
23. Observation
24. Notification
25. Workflow
26. Audit Event

Specialized modules should reuse these objects.

---

# 20. PEOPLE

Every human being is represented as a Person.

Do not build separate databases for family members, workers, vendors, etc.

A person can have multiple operational roles.

Example:

Person may be:

- Adult Household Member
- Parent/Guardian
- Business Manager
- Driver
- School Administrator

Another may be:

- Independent Contractor
- Maintenance Team Member
- Authorized Driver

---

# 21. PERSON CATEGORIES

Suggested operational categories:

## Household

- Adult Household Member
- Child
- Extended Family
- Guest / Temporary Resident

## Work & Services

- Employee
- Independent Contractor
- Occasional Service Provider
- Professional Service Provider
- Vendor/Supplier Contact

Operational role and legal classification must be separate.

Example:

Operational Role:
Carpenter

Engagement Classification:
Independent Contractor

Do not infer a legal classification merely from operational activity.

Permit:

**Classification to be confirmed**

where appropriate.

---

# 22. PERSON PROFILE

Each Person profile may contain:

## Overview

- legal name;
- preferred name;
- date of birth;
- birthplace;
- photo;
- status;
- household relationship;
- operational roles;
- current location;
- contact information.

## Relationships

- parent/guardian;
- child;
- relative;
- emergency contact;
- responsible adult;
- authorized caregiver;
- other operational relationships.

## Administration

- nationalities;
- citizenship cases;
- immigration/residency;
- appointments;
- administrative deadlines.

## Documents

- passports;
- identification;
- birth records;
- residence permits;
- licenses;
- school records;
- certificates;
- other files.

## Health

Restricted section.

## Financial

- allowance;
- advances;
- reimbursements;
- balances;
- approved relevant transactions.

## Work

When applicable:

- schedule;
- compensation;
- agreements;
- role;
- department;
- projects;
- tasks;
- work notes.

## Activity

Permission-filtered activity history.

---

# 23. HEALTH

Health information is highly restricted.

Not every administrator can automatically access it.

Support:

## Emergency Information

- blood type;
- allergies;
- important emergency considerations;
- emergency contacts;
- preferred medical facility;
- relevant emergency documents.

## Vaccinations

Fields:

- vaccine;
- disease;
- dose;
- date;
- location/facility;
- country;
- manufacturer;
- lot number;
- next dose;
- certificate/document;
- notes.

## Health Matters

Examples:

- injury;
- pregnancy follow-up;
- dental treatment;
- vaccination course;
- ongoing health concern.

Fields:

- opened date;
- status;
- related visits;
- follow-ups;
- documents.

## Medical Visits

Types:

- doctor;
- dentist;
- hospital;
- emergency;
- laboratory;
- specialist;
- vaccination;
- other.

Store:

- person;
- date;
- facility;
- provider;
- purpose;
- concise factual summary;
- recommendations;
- follow-up;
- documents;
- expense;
- related event.

High-stakes health advice generated by AI must be appropriately cautious.

---

# 24. NATIONALITIES & CITIZENSHIP CASES

A child may have multiple citizenship or nationality processes.

Do not merely store:

“Portuguese — pending.”

Create:

# Citizenship Case

Fields:

- person;
- country;
- basis/notes;
- status;
- responsible person;
- authority/consulate;
- checklist;
- documents;
- appointments;
- expenses;
- deadlines;
- next step;
- history.

Example statuses:

Not Started
→ Gathering Documents
→ Application Ready
→ Submitted
→ Processing
→ Approved
→ Registration Complete
→ Passport/ID Requested
→ Complete

Workflow templates may exist by nationality/process.

AI must not independently guarantee legal eligibility.

Templates should represent configured/verified administrative requirements.

---

# 25. OTHER ADMINISTRATIVE CASES

Use the same Process/Case engine for:

- passport renewal;
- residence permit;
- visa;
- driver’s license;
- school enrollment;
- government registration;
- insurance claim;
- other multi-step processes.

This avoids duplicating workflow engines.

---

# 26. DOCUMENT MANAGEMENT — KALAHARI VAULT

Documents may include:

- passports;
- IDs;
- birth certificates;
- citizenship records;
- immigration records;
- contracts;
- receipts;
- invoices;
- vehicle records;
- medical documents;
- property documents;
- equipment manuals;
- warranties;
- school documents;
- business records;
- photos.

Store binary files in object/file storage.

Store metadata and relationships in PostgreSQL.

Do not store large binary files directly in relational database tables.

---

# 27. AI DOCUMENT INGESTION

When a user uploads a document:

1. detect document type;
2. read permitted content;
3. identify likely person/business/project/vehicle;
4. extract metadata;
5. generate descriptive filename;
6. determine likely storage category;
7. detect expiration date;
8. detect document number where useful;
9. suggest relationships;
10. show concise confirmation;
11. save after authorization.

Example:

“I identified this as Kelly’s Portuguese passport expiring 14 August 2031.”

Buttons:

**Confirm**
**Edit**

---

# 28. AUTOMATIC FILE NAMING

Never leave files permanently named:

- IMG_8821.jpg
- scan.pdf
- document12.pdf

Generate concise descriptive filenames.

Person:

`Person - Document Type - Country - Relevant Date`

Finance:

`Business or Department - Document Type - Vendor - Date - Amount`

Vehicle:

`Vehicle - Document Type - Relevant Date`

Property:

`Location - Document Type - Authority - Date`

Examples:

`Matteo Andrade - Birth Certificate - Sao Tome - 2026-04-12.pdf`

`Kelly Oliveira - Portuguese Passport - Expires 2031-08-14.pdf`

`Egg Production - Feed Invoice - Vendor Name - 2026-08-31 - 2450 STN.pdf`

Allow user editing.

Retain original filename as metadata.

---

# 29. DOCUMENT EXPIRATION ENGINE

Track expiry for:

## People

- passports;
- IDs;
- visas;
- residence permits;
- licenses;
- certificates.

## Vehicles

- insurance;
- registration;
- inspection.

## Businesses

- permits;
- registrations;
- licenses.

## Assets

- warranties;
- certifications.

## Property

- permits;
- authorizations.

Support configurable warning periods such as:

180 days
120 days
90 days
60 days
30 days
7 days

Kalahari Coach proactively recommends renewal workflows.

---

# 30. DOCUMENT SEARCH

Search must index:

- filename;
- extracted text;
- metadata;
- related persons;
- dates;
- vendors;
- countries;
- document type;
- AI summary.

Natural-language examples:

“Find Matteo’s American passport.”

“Show me the invoice for chicken feed last month.”

“Which documents expire this year?”

---

# 31. DATA STORAGE ARCHITECTURE

Use:

## PostgreSQL

For structured relational data.

## Object Storage

For:

- documents;
- photos;
- videos;
- audio;
- receipts;
- scans.

## Metadata

Store object references, hashes, ownership, permissions and entity relationships in database.

---

# 32. BACKUPS ARE MISSION CRITICAL

Data must survive:

- application bugs;
- accidental deletion;
- deployment errors;
- account problems;
- database corruption;
- malicious deletion;
- storage problems;
- provider failures.

Design several independent backup layers.

---

# 33. BACKUP ARCHITECTURE

Minimum target architecture:

## Layer 1
Production PostgreSQL database.

## Layer 2
Automated database backups/snapshots.

Maintain historical restore points.

Prefer categories:

- daily;
- weekly;
- monthly.

## Layer 3
Primary object storage.

## Layer 4
Independent backup copy.

Support integrations later with:

- Google Drive;
- Dropbox.

Do not treat Dropbox or Google Drive as the live relational database.

## Layer 5
Optional encrypted offline backup.

Support periodic export for encrypted physical storage.

---

# 34. BACKUP MONITORING

Administrator dashboard:

Database Backup:
✅

File Backup:
✅

Google Drive Replication:
✅ / configured status

Dropbox Replication:
✅ / configured status

Last Successful Backup:
timestamp

Last Restore Test:
timestamp

Backup failures must create a Critical Issue.

---

# 35. RESTORE TESTING

Backups are not considered reliable merely because files exist.

Maintain:

- restore procedure;
- backup verification;
- periodic restore testing;
- integrity checks.

---

# 36. FILE INTEGRITY

Where practical use:

- checksums;
- versioning;
- upload timestamp;
- uploader;
- AI extraction version;
- access history for highly sensitive documents.

---

# 37. SOFT DELETION

Important records should not normally disappear immediately.

Deletion workflow:

Active
→ Deleted / Trash
→ retention period
→ permanent deletion if authorized

Some records should require elevated permission for permanent deletion.

Audit events should normally be append-only.

---

# 38. TASKS

Definition:

A Task is generally a simple, clearly defined action expected to take approximately 15 minutes or less.

Examples:

- call pharmacy;
- buy screws;
- inspect water level;
- take photo;
- move item;
- verify document.

Fields:

- title;
- description;
- owner;
- supporting participants if needed;
- due date;
- priority;
- location;
- department;
- related project;
- related person;
- status;
- attachments.

Typical statuses:

Not Started
In Progress
Waiting
Completed
Cancelled

Avoid unnecessary complexity.

---

# 39. PROJECTS

A Project generally requires more than a simple short action, planning, coordination, multiple steps or significant work.

Every project must have exactly:

**one Leader**

and may have:

**multiple Collaborators**

Never allow multiple project leaders.

Fields:

- name;
- objective;
- leader;
- collaborators;
- department;
- location;
- business;
- start date;
- target date;
- status;
- budget;
- tasks;
- expenses;
- materials;
- files;
- photos;
- issues;
- decisions.

Keep project management simple.

---

# 40. CRITICAL ISSUES

Critical Issues are not merely high-priority tasks.

A Critical Issue is a matter that must remain prominently visible and repeatedly reviewed until properly resolved.

Examples:

- water system failure;
- major safety concern;
- document urgently expiring;
- construction blocked;
- serious business discrepancy;
- major vehicle issue.

Required fields:

- title;
- description;
- responsible owner/leader;
- department;
- origin/source;
- opened date;
- last review date;
- next review;
- status;
- resolution criteria.

Typical origins:

- meeting;
- inspection;
- project;
- maintenance request;
- incident;
- manual entry.

Critical Issues remain visible until:

**Resolved**

or formally downgraded.

---

# 41. DAILY CRITICAL ISSUE REVIEW

Kalahari Coach should proactively ask responsible users for updates on active Critical Issues.

Example:

“The wood-cutting machine issue is still critical. What changed since yesterday?”

Do not create repetitive notifications when meaningful progress is already recorded.

---

# 42. MAINTENANCE REQUESTS

Any authorized household member may report a maintenance problem.

Maintenance Request is an intake object.

Example:

“Bathroom faucet leaking.”

Request may later become:

- Task
- Project
- Critical Issue
- No Action / Closed

Fields:

- requester;
- location;
- area;
- description;
- photo/video;
- perceived urgency;
- assigned reviewer;
- status.

Statuses:

Submitted
Reviewed
Assigned
In Progress
Completed
Confirmed Resolved
Closed

---

# 43. AI MAINTENANCE FLOW

User:

“The sink under Kelly’s bathroom is leaking.”

Coach determines:

- maintenance workflow;
- location if known;
- plumbing category;
- likely priority.

If safety context is unclear:

“Is the water creating an electrical hazard or significant damage?”

Ask only for missing information.

Then create the appropriate record.

---

# 44. DEPARTMENTS

Create configurable Departments / Operational Areas.

Possible examples:

- Household Operations
- Maintenance
- Construction
- Gardening & Agriculture
- Transportation
- Safety
- School
- Finance
- Purchasing
- Egg Production
- Rabbit Production
- Mini Market

Departments can own:

- people;
- tasks;
- projects;
- critical issues;
- budgets;
- workflows.

---

# 45. EVENTS

Events represent organized activities involving people/time/logistics.

Examples:

- city shopping trip;
- doctor visit;
- school event;
- government appointment;
- meeting;
- delivery;
- maintenance visit.

Fields:

- name;
- purpose;
- coordinator;
- date/time;
- departure;
- expected return;
- participants;
- driver;
- vehicle;
- locations/stops;
- tasks;
- funds;
- checklist;
- notes.

---

# 46. CITY TRIP FLOW

Example:

User:

“Tomorrow Kelly, Joel and the children need to go to town for supermarket, pharmacy and doctor.”

Coach should infer known information.

Ask only for missing essentials.

Create:

- event;
- participants;
- coordinator;
- driver;
- vehicle;
- stops;
- relevant shopping list;
- linked appointments;
- requested funds;
- participant tasks.

Do not require repetitive manual entry.

---

# 47. RECURRING ACTIVITIES

Support recurring:

- schedules;
- inspections;
- shopping;
- meetings;
- payroll;
- inventory counts;
- maintenance checks;
- school administration;
- business reviews.

Do not automatically generate large amounts of clutter months in advance.

Generate actionable instances appropriately.

---

# 48. WORKERS & SERVICE PROVIDERS

Each work relationship may include:

- operational role;
- legal/engagement classification;
- department;
- supervisor;
- schedule;
- compensation;
- agreements;
- tasks;
- projects;
- advances;
- notes;
- documents.

Do not infer employee status merely because someone performs work.

---

# 49. DEFAULT WORK SCHEDULE TEMPLATE

Create configurable default template:

Monday–Friday:

08:00–12:00
13:00–17:00

Saturday:

08:00–12:00

Sunday:

Off

Individual people may have different schedules.

Support:

- standard;
- morning only;
- part-time;
- custom;
- project-based.

---

# 50. COMPENSATION

Support compensation structures:

- monthly;
- weekly;
- daily;
- hourly;
- per-task;
- per-project;
- commission;
- combination.

Store terms clearly.

Compensation changes create audit events.

---

# 51. WORK NOTES

Notes should favor factual records.

Good:

“Scheduled start 08:00. Arrival recorded 09:17.”

Good:

“Agreed to complete bathroom door by September 2.”

Avoid:

“Lazy.”

Avoid:

“Dishonest.”

The UI should encourage objective observations and agreements.

---

# 52. AGREEMENTS

Important agreements should not be buried inside notes.

Agreement may contain:

- participants;
- date;
- subject;
- terms;
- amount;
- due date;
- payment terms;
- attachments;
- status.

Statuses:

Draft
Accepted
Completed
Cancelled
Replaced

---

# 53. FINANCIAL SYSTEM

Kalahari needs lightweight operational finance rather than full enterprise accounting complexity for every user.

Support:

- funds requests;
- allowances;
- advances;
- reimbursements;
- gifts;
- household expenses;
- business expenses;
- salary deductions;
- contractor payments;
- capital contributions;
- business distributions;
- person ledgers;
- reconciliation.

---

# 54. FUNDS REQUEST WORKFLOW

Any authorized person may submit a funds request.

Basic input may be conversational:

“I need 2,000 STN tomorrow for chicken feed.”

System creates:

- requester;
- recipient;
- amount;
- currency;
- purpose;
- required date;
- likely business/department;
- suggested treatment.

Workflow:

Requested
→ Finance Review
→ Final Approval if required
→ Disbursement
→ Reconciliation if required
→ Closed

---

# 55. FINANCE REVIEW

Bookkeeper may:

- approve;
- modify;
- partially approve;
- return for clarification;
- reject;
- allocate accounting treatment.

Requester does not necessarily determine accounting treatment.

---

# 56. SPLIT CLASSIFICATION

A single request may be allocated across multiple treatments.

Example:

Request:
100 USD

Approved:
100 USD

Allocation:

Gift:
20

Allowance:
30

Salary Advance:
50

Total allocation must equal approved amount before final reconciliation.

---

# 57. FINANCIAL CLASSIFICATIONS

Initial categories:

## Household

- Allowance
- Gift
- Reimbursement
- Household Expense
- Medical Expense
- Education Expense

## Work

- Salary/Wage
- Salary Advance
- Reimbursement
- Bonus
- Contractor Payment
- Project Payment

## Business

- Business Expense
- Capital Contribution
- Business Advance
- Inventory Purchase

## Personal Ledger

- Loan/Advance
- Repayment

## Other

- Transfer
- Other with required explanation

---

# 58. PERSON FINANCIAL LEDGER

Use one universal Person Ledger rather than separate debt systems.

Possible categories:

- allowance;
- advances;
- reimbursements;
- salary deductions;
- gifts;
- payments;
- business distributions;
- loans;
- repayments.

Balance must be calculated automatically.

Never require manual balance calculations.

---

# 59. ALLOWANCES

Allowance may be configured per person.

Example:

Monthly:
3,000 STN

Used:
1,100 STN

Available:
1,900 STN

Funds requests may be charged against allowance.

---

# 60. ADVANCES

Support:

- advance amount;
- outstanding amount;
- repayment method;
- deduction amount;
- installment schedule.

Example:

Advance:
2,000 STN

Deduct:
500/month.

---

# 61. RECONCILIATION

Example:

Disbursed:
1,000 STN

Spent:
870 STN

Remaining:
130 STN

User must record:

- return;
- permitted reclassification;
- other approved disposition.

Allow receipt upload by photo.

AI extracts:

- vendor;
- date;
- amount;
- likely category.

---

# 62. UNIVERSAL APPROVAL ENGINE

Do not create separate approval logic for every module.

Create a reusable Approval Workflow engine.

Supports:

- sequential approvals;
- parallel approvals;
- amount thresholds;
- department rules;
- business rules;
- required roles;
- final approver;
- substitute approver;
- rejection;
- return for clarification;
- audit trail.

---

# 63. APPROVAL EXAMPLES

Funds Request:

Finance
→ Final Approver
→ Disbursement

Major Purchase:

Department Leader
→ Finance
→ Final Approver

Business Profit Distribution:

Business Manager
→ Finance
→ Final Approver

Major Project:

Department Leader
→ Final Approver

Sensitive Deletion:

Administrator
→ System Owner

---

# 64. APPROVAL TIMELINE

Show clearly:

Requested
→ Finance Approved
→ Final Approved
→ Disbursed
→ Reconciled
→ Closed

Every approval must record:

- approver;
- timestamp;
- decision;
- comments;
- modifications.

---

# 65. BUSINESSES

Support unlimited mini-business units.

Initial examples may include:

- Egg Production
- Rabbit Production
- Agriculture
- Mini Market
- Street Vendor Kits
- School Administration business unit where applicable

Each business has:

- manager;
- participants;
- capital contributors;
- sales;
- expenses;
- inventory;
- assets;
- transactions;
- profit calculations;
- distributions;
- documents;
- tasks;
- projects;
- reports.

---

# 66. MINI-BUSINESS UX

Do not expose complicated accounting terminology unnecessarily.

Users commonly see:

## Money In

- Sale
- Other Income

## Money Out

- Inventory
- Feed
- Transport
- Supplies
- Repairs
- Utilities
- Other Expense

## Investment

- Capital Contribution
- Equipment Investment

The system handles more formal categorization underneath.

---

# 67. CAPITAL VS REVENUE

Capital contribution must never be treated as revenue.

Example:

20,000 STN contributed by investor:

**Capital Contribution**

not Sales.

Underlying accounting must remain internally coherent even if UI is simplified.

---

# 68. PROFIT

Basic mini-business model:

Revenue
− Cost of Goods Sold
− Operating Expenses
= Profit

Then apply configured distribution policy.

Example:

Profit:
8,000

Reinvest:
20% = 1,600

Distributable:
6,400

Partner A:
3,200

Partner B:
3,200

Distribution requires approval where configured.

---

# 69. BUSINESS AGREEMENTS

Each business may define:

- capital contributor;
- operating-cost responsibility;
- profit-sharing percentages;
- reinvestment policy;
- manager;
- effective date;
- revision history.

Never assume all businesses use the same agreement.

---

# 70. MINI MARKET

Support simple inventory.

Per product:

- name;
- SKU/barcode optional;
- cost;
- sale price;
- current quantity;
- minimum stock;
- supplier;
- sales;
- losses/damage;
- physical counts.

Show:

Expected Quantity

vs

Physical Count

Difference

AI may highlight unusual discrepancies.

---

# 71. EGG PRODUCTION

Keep daily operation extremely easy.

Daily entry may include:

- hens alive;
- eggs collected;
- damaged eggs;
- sold;
- household consumption;
- feed used;
- feed purchased;
- mortality;
- notes.

Calculate automatically:

- eggs per hen;
- laying rate;
- feed per egg;
- estimated cost per egg;
- revenue;
- margin.

Daily entry should ideally take less than one minute.

AI should allow spoken entry:

“We collected 86 eggs today, broke three, sold 60.”

---

# 72. ASSETS

Assets include:

- vehicles;
- generators;
- pumps;
- tools;
- machines;
- appliances;
- agricultural equipment;
- furniture;
- safety equipment.

Fields may include:

- asset name;
- type;
- location;
- responsible person;
- purchase date;
- cost;
- supplier;
- warranty;
- serial number;
- documents;
- maintenance history;
- status.

---

# 73. INVENTORY

Inventory may include:

- construction materials;
- plumbing supplies;
- electrical supplies;
- feed;
- business stock;
- cleaning supplies;
- fuel.

Track only at a level that produces practical value.

Avoid burdensome inventory tracking for low-value miscellaneous items unless explicitly configured.

---

# 74. LOCATIONS

Create hierarchical Locations.

Example:

Micondo
→ Kelly House
→ Bathroom

Micondo
→ Workshop

Micondo
→ Chicken Area

Micondo
→ School

Micondo
→ Warehouse

Locations can link to:

- people;
- assets;
- requests;
- inspections;
- projects;
- documents;
- inventory.

---

# 75. QR CODE SUPPORT

Future-friendly support for QR labels on:

- asset;
- vehicle;
- building;
- machine;
- storage location.

Scan QR:

Open asset/location.

Show:

- maintenance;
- manual;
- issues;
- inspection;
- files.

Button:

**Report Problem**

---

# 76. MAINTENANCE

Categories may include:

- Electrical
- Plumbing
- Building
- Carpentry
- Water
- Solar
- Generator
- Vehicle
- Appliance
- Machine
- Internet
- Safety Equipment

Allow preventive schedules.

But only use recurring maintenance when it produces real value.

---

# 77. INSPECTIONS

Create reusable inspection templates.

Example:

Weekly House Safety Check:

- exposed electrical hazards;
- water leaks;
- doors/locks;
- smoke detection;
- child-safety gates;
- dangerous objects;
- structural concerns.

Do not make inspections unnecessarily long.

AI Coach may guide the user conversationally through them.

Failed inspection item may generate:

- maintenance request;
- task;
- project;
- critical issue.

---

# 78. SAFETY & EMERGENCY

Module:

**Safety & Emergency**

Contains:

- emergency contacts;
- emergency procedures;
- emergency supplies;
- safety inspections;
- incident workflows;
- restricted emergency medical information.

Avoid unnecessarily surveillance-oriented design.

---

# 79. EMERGENCY PROCEDURES

Possible workflows:

- child injury;
- adult injury;
- pregnancy/labor;
- fire;
- vehicle accident;
- serious illness;
- missing child;
- electrical emergency;
- water emergency;
- security incident.

Procedures must be clear, conservative and easy to access.

The AI should not pretend to replace professional emergency or medical judgment.

---

# 80. SOP LIBRARY

Categories:

- Household
- Children
- Health/Emergency
- Transportation
- Shopping
- Work
- Construction
- Maintenance
- Agriculture
- School
- Business
- Safety

Each procedure:

- title;
- purpose;
- responsible role;
- steps;
- checklist;
- required items;
- contacts;
- attachments;
- version;
- last reviewed.

Kalahari Coach can guide users through procedures conversationally.

---

# 81. SCHOOL ADMINISTRATION

Kalahari Family handles administrative operations of the school.

It must not duplicate the separate SkillQuest AI learning system.

Kalahari School Administration covers:

- students;
- parent/guardian records;
- teachers/staff;
- attendance;
- school calendar;
- transportation;
- school facilities;
- supplies;
- equipment;
- administrative meetings;
- school finances;
- purchasing;
- school documents;
- student administrative records;
- health/emergency administrative information;
- pickup authorization;
- events;
- incidents;
- operating procedures.

---

# 82. SKILLQUEST AI SEPARATION

SkillQuest AI remains responsible for:

- curriculum;
- courses;
- levels;
- missions;
- lessons;
- questions;
- videos;
- learning activities;
- competencies;
- assessments;
- reflections;
- teacher educational observations;
- academic progress;
- mastery;
- educational recommendations;
- learning pathways.

Do not duplicate these functions in Kalahari Family.

---

# 83. FUTURE LEARNING CENTER INTEGRATION

Eventually Kalahari School shows:

**Learning Center**

Click opens SkillQuest.

Target future experience:

single sign-on.

Kalahari Person may map to SkillQuest Learner.

Maintain separate databases initially.

Example mapping:

Kalahari Person ID
↔
SkillQuest Learner ID

Kalahari may display limited summary information.

Academic source of truth remains SkillQuest.

---

# 84. MEETINGS

Meetings contain:

- date;
- participants;
- coordinator;
- agenda;
- notes;
- decisions;
- tasks;
- projects;
- critical issues;
- linked documents.

Eventually support:

- voice recording;
- transcription;
- AI meeting summary.

---

# 85. AI MEETING PROCESSING

Future workflow:

Start Meeting

→ Record/transcribe with appropriate consent

→ AI extracts proposed:

- decisions;
- tasks;
- projects;
- critical issues;
- funds requests;
- owners;
- deadlines.

Then show:

**Proposed Meeting Actions**

for human review before saving.

Do not automatically make every conversational statement permanent.

---

# 86. DECISIONS

Maintain a searchable Decision Register.

Fields:

- decision;
- date;
- participants;
- source meeting;
- rationale if documented;
- active/replaced status;
- related action items.

Example:

“Egg business will retain 20% of monthly profit for reinvestment beginning September 2026.”

---

# 87. UNIVERSAL INBOX

Create a frictionless Inbox.

Users may dump:

- receipt;
- document;
- photo;
- screenshot;
- voice note;
- message.

AI determines likely destination.

Example:

User uploads receipt photo.

Coach:

“This appears to be an invoice from XYZ Hardware for 3,250 STN dated August 31 and probably relates to the Chicken House project. Should I record it as a project expense?”

This should significantly reduce filing work.

---

# 88. SEARCH — ASK KALAHARI

The primary search field is:

# Ask Kalahari

It has three modes conceptually, although users should not need to select a mode.

## FIND

“Find Matteo’s passport.”

## EXPLAIN

“Why is Kelly’s allowance only 1,250 STN?”

## DO

“Create a project to repair the roof.”

Search should cover authorized:

- structured database data;
- documents;
- document text;
- project history;
- decisions;
- transactions;
- conversations retained as records;
- observations;
- events;
- tasks.

---

# 89. HELP THROUGH CONVERSATION

Do not require traditional help manuals for common tasks.

User:

“How do I request money?”

Coach:

“Tell me the amount, what you need it for and when you need it. I can create the request for you.”

User:

“How do I upload a vaccine?”

Coach:

“Upload a photo of the vaccination card and tell me whose record it is if I cannot determine it.”

The application should teach itself conversationally.

---

# 90. ONE-ENTRY RULE

Information should normally be entered once.

Example:

“I paid 850 STN at the pharmacy for Matteo.”

One interaction may create relationships between:

- financial transaction;
- child/person;
- medical category;
- household expense;
- receipt;
- relevant medical visit.

Do not require entry in five modules.

---

# 91. PROGRESSIVE DISCLOSURE

Do not overwhelm users with every possible field.

Example:

Creating person initially may require:

- name;
- category;
- basic contact/date of birth where relevant.

Additional fields appear only when relevant.

Child:
child-related fields.

Worker:
work-related fields.

Business manager:
business fields.

---

# 92. DO NOT ASK FOR INFORMATION THE SYSTEM ALREADY KNOWS

If document clearly shows:

- owner;
- country;
- type;
- expiration;

do not ask the user to manually re-enter it.

Show AI interpretation and ask for confirmation where appropriate.

---

# 93. ASK ONLY FOR MISSING INFORMATION

Example:

“Organize a city trip tomorrow with Kelly and Joel.”

System already knows:

- tomorrow’s date;
- profiles;
- existing vehicles;
- authorized drivers;
- calendar conflicts where available.

Ask only what is genuinely missing.

---

# 94. ROLE-SPECIFIC HOME EXPERIENCES

Different users must see different home screens.

## Household Member

- Ask Kalahari
- Today
- My Tasks
- My Events
- My Requests
- My Documents
- My Business if applicable

## Bookkeeper

- Pending Funds Reviews
- Approved Awaiting Disbursement
- Reconciliation Needed
- Finance Alerts

## Maintenance Worker

- Critical Issues
- Projects
- Tasks
- Maintenance Requests

## Business Manager

- Business Snapshot
- Sales
- Expenses
- Inventory
- Recommendations

## System Owner

- Command Center
- Critical Issues
- Approvals
- Family Administration
- Businesses
- Projects
- Finance
- Documents
- Reports

---

# 95. PERMISSIONS

Server-side authorization is mandatory.

Never rely solely on hidden UI elements.

Potential roles:

- System Owner
- Household Administrator
- Household Member
- Finance Administrator / Bookkeeper
- Business Manager
- School Administrator
- Department Leader
- Team Supervisor
- Worker / Service Provider
- Driver
- Viewer
- Custom Role

Permissions must support fine-grained access.

---

# 96. SENSITIVE DATA

Highly sensitive classes:

- health;
- identity;
- citizenship;
- immigration;
- financial balances;
- compensation;
- children’s records;
- private household documents.

These require stricter access.

Kalahari Coach uses identical permission boundaries.

AI must never bypass normal permissions.

---

# 97. AUDIT LOG

Important changes record:

- actor;
- timestamp;
- action;
- entity;
- old value where appropriate;
- new value where appropriate;
- source;
- AI-assisted status where relevant.

Example:

“Aug 31 14:35 — Compensation changed from 3,000 STN to 3,500 STN.”

Financial and identity-related changes should be especially auditable.

---

# 98. NOTIFICATIONS

Three levels:

## Action Required
Requires user action.

## Important
User should know.

## FYI
Available in feed.

Avoid unnecessary push notifications.

---

# 99. MOBILE-FIRST

Most users may use phones or tablets.

Design mobile first.

Requirements:

- large touch targets;
- fast loading;
- obvious microphone;
- camera upload;
- simple cards;
- minimal typing;
- bottom navigation where appropriate;
- responsive desktop layout;
- accessible interface.

---

# 100. PRIMARY MOBILE HOME SCREEN

Recommended structure:

## Ask Kalahari

Large central text/voice field.

Then:

## Today

- tasks;
- events;
- approvals;
- Coach recommendations.

Then quick actions:

- Request Money
- Report Problem
- Upload Document
- Record Expense
- Plan Event
- Add Task

Avoid huge navigation menu.

---

# 101. DESKTOP EXPERIENCE

Desktop may expose more advanced management functionality.

Recommended high-level navigation:

- Home
- Ask Kalahari
- People
- Operations
- Finance
- Businesses
- School
- Assets
- Documents
- Reports
- Administration

Do not expose dozens of top-level menu items.

---

# 102. LANGUAGE

Architect localization from Day 1.

Initial development language:

English.

Production primary target:

Portuguese.

Future:

French
English

Do not hardcode UI text inside components.

Use localization keys.

Example:

`people.add_person`

not hardcoded literal strings throughout application.

---

# 103. TIMEZONE & CURRENCY

Support:

- configurable organization timezone;
- multiple currencies;
- STN as an important working currency;
- USD/EUR and others where needed.

Financial records must retain original currency.

Do not silently convert historical amounts.

---

# 104. AUTHENTICATION

Use secure branded application authentication appropriate for household users.

Support:

- email;
- secure sessions; authenticated browser sessions expire after 60 minutes without user activity, synchronized across tabs;
- account recovery;
- optional stronger authentication for privileged users.

System Owner and highly privileged roles should support strong security.

---

# 105. ORGANIZATION ARCHITECTURE

Even if initially used for one household, architect data with:

`organization_id`

or equivalent tenant boundary.

Do not hardcode every database record to one family.

This allows later expansion without redesign.

---

# 106. SECURITY PRINCIPLES

- least privilege;
- server-side authorization;
- encrypted transport;
- secure secret management;
- no credentials in repository;
- protected file access;
- signed/private file access;
- audit sensitive actions;
- avoid exposing internal database IDs unnecessarily;
- input validation;
- upload validation;
- rate limiting where appropriate.

---

# 107. AI SECURITY

All AI tools must use permission-scoped retrieval.

Never send unrestricted database snapshots to AI.

Retrieve only the minimum authorized data needed for the user’s request.

For especially sensitive information, apply stronger safeguards.

---

# 108. AI CONFIDENCE

Internally track confidence when AI extracts or infers important metadata.

High confidence:

Show simple confirmation.

Low confidence:

Ask clarification.

Example:

“This appears to be either a hospital birth record or civil birth certificate. Which one is it?”

Do not silently save uncertain identity information.

---

# 109. AI MODEL ABSTRACTION

Do not tightly hardcode business logic to one AI provider.

Create an AI service layer.

Possible capabilities:

- text reasoning;
- document extraction;
- speech transcription;
- speech response;
- embeddings/search;
- classification.

Allow future provider changes.

---

# 110. WORKFLOW ENGINE

Build workflows as deterministic state machines.

Every workflow has:

- type;
- current state;
- allowed transitions;
- required fields;
- permission rules;
- approval requirements;
- generated actions;
- linked entities;
- audit history.

Examples:

- funds request;
- citizenship case;
- maintenance request;
- passport renewal;
- event;
- business distribution.

---

# 111. COMMAND INTERPRETATION

Kalahari Coach should convert natural language into structured tool actions.

Examples:

`create_task`

`create_project`

`create_critical_issue`

`create_funds_request`

`create_event`

`upload_document`

`start_process`

`record_expense`

`find_document`

`get_person_balance`

`record_maintenance_request`

AI may not directly write unrestricted SQL.

Use validated service methods.

---

# 112. CONFIRMATION CARDS

For meaningful actions show concise confirmation card.

Example:

## Create Funds Request

Kelly

2,000 STN

Egg Production → Chicken Feed

Needed Tomorrow

Approval:

Finance → Final Approver

Buttons:

Confirm
Edit
Cancel

---

# 113. GLOBAL ACTIVITY STREAM

Maintain system events for major changes.

But do not force ordinary users to read a noisy feed.

Activity stream is mainly useful for:

- audit;
- admin review;
- AI memory;
- troubleshooting.

---

# 114. REPORTS

Start with only useful reports.

Potential examples:

- Critical Issues
- Projects by Department
- Upcoming Document Expirations
- Funds Requests
- Outstanding Advances
- Business Profitability
- Inventory Discrepancies
- Maintenance History
- Upcoming Administrative Processes
- School Attendance
- Asset Maintenance Due

Avoid building dozens of unused reports.

---

# 115. DAILY COACH BRIEF

Coach may generate personalized daily brief.

Example:

“Good morning. These are the four things I recommend focusing on today.”

Each recommendation should support:

- why;
- act now;
- dismiss;
- postpone;
- delegate where allowed.

---

# 116. SYSTEM OWNER BRIEF

System Owner may receive summarized:

- critical issues;
- approvals;
- overdue projects;
- expiring documents;
- financial exceptions;
- business performance;
- administrative deadlines;
- backup health.

Think of this as a family operations Chief of Staff.

---

# 117. PERFORMANCE REQUIREMENTS

Optimize for:

- fast mobile loading;
- responsive conversational interface;
- efficient database queries;
- paginated large lists;
- background processing for expensive document AI tasks where appropriate;
- clear processing states.

Never freeze the interface waiting for long AI processing.

---

# 118. OFFLINE/POOR CONNECTIVITY CONSIDERATION

Because users may sometimes have weak connectivity, architect common mobile data capture so temporary submissions can be retried safely.

Especially useful for:

- photos;
- receipts;
- maintenance reports;
- short notes;
- simple task completion.

Do not duplicate submissions on retry.

---

# 119. DEVELOPMENT RULE — NO FAKE FEATURES

A feature is not complete because a screen exists.

Every completed feature must:

- save to database;
- reload correctly;
- enforce permissions server-side;
- handle errors;
- work mobile;
- work desktop;
- support actual workflow;
- have validation;
- be tested.

Never create decorative buttons with no functioning backend.

---

# 120. DEVELOPMENT RULE — DO NOT BUILD EVERYTHING AT ONCE

Build in controlled phases.

Do not advance until current phase passes acceptance criteria.

Preserve database migrations and maintain backward compatibility where practical.

Create checkpoints after stable phases.

---

# 121. PHASE 1 — CORE PLATFORM & AI FOUNDATION

Build:

- responsive mobile-first shell;
- branded authentication;
- organization;
- user accounts;
- roles;
- permissions;
- Person;
- Location;
- Department;
- audit events;
- localization architecture;
- basic Kalahari Coach text interface;
- AI service abstraction;
- structured command/tool framework;
- Action Center foundation;
- universal Inbox;
- basic global search framework;
- PostgreSQL;
- object storage connection;
- secure API architecture.

Phase 1 must prove that conversational commands can create real structured records.

Example:

“Create a task for Joel tomorrow to inspect the water tank.”

Must result in persistent database Task.

---

# 122. PHASE 1 ACCEPTANCE TESTS

Verify:

1. Sign-in works.
2. Unauthorized API access fails.
3. Different roles return different authorized data.
4. Person creation persists.
5. Locations persist.
6. Departments persist.
7. Coach can create at least Task and simple Event.
8. Coach asks for missing required information.
9. Confirmation card works.
10. Audit event created.
11. Mobile layout works.
12. Desktop works.
13. Localization architecture works.
14. Restart/redeploy does not lose data.

---

# 123. PHASE 2 — OPERATIONS

Build:

- Tasks;
- Projects;
- Critical Issues;
- Events;
- Maintenance Requests;
- Meetings;
- Decisions;
- recurring activity foundation;
- role-specific dashboards;
- daily Coach recommendations.

Ensure relationships among these entities work properly.

---

# 124. PHASE 2 ACCEPTANCE TESTS

Test end-to-end:

Maintenance report
→ reviewer
→ Project
→ Leader
→ Collaborator
→ completed
→ requester sees resolution.

Critical Issue:

Created
→ remains on Action Center
→ daily review
→ resolved
→ leaves active critical list but retains history.

Project:

Cannot have multiple leaders.

---

# 125. PHASE 3 — DOCUMENTS & KALAHARI VAULT

Build:

- object storage;
- secure uploads;
- document database;
- AI document reading;
- AI classification;
- automatic naming;
- metadata extraction;
- expiration engine;
- related entity linking;
- document search;
- soft deletion;
- document permissions;
- universal Inbox filing.

---

# 126. PHASE 3 ACCEPTANCE TEST

Upload passport with meaningless filename.

System should:

- read file;
- identify likely person;
- classify passport;
- extract country;
- detect expiration;
- generate descriptive filename;
- ask for confirmation;
- store binary file;
- store metadata;
- link to person;
- create future expiry monitoring.

---

# 127. PHASE 4 — FINANCE & APPROVALS

Build:

- universal approval engine;
- funds requests;
- bookkeeper review;
- final approval;
- split classification;
- disbursement;
- reconciliation;
- Person Ledger;
- allowances;
- advances;
- receipt AI;
- transaction history.

---

# 128. PHASE 4 ACCEPTANCE TEST

User tells Coach:

“I need 100 USD.”

Coach collects missing reason/date.

Bookkeeper classifies:

20 gift
30 allowance
50 advance

Final approver approves.

Bookkeeper disburses.

User uploads receipt where applicable.

System reconciles.

All events visible in audit timeline.

---

# 129. PHASE 5 — BUSINESSES

Build:

- Business;
- business agreements;
- sales;
- expenses;
- capital;
- profit calculation;
- reinvestment;
- distributions;
- business inventory;
- Mini Market;
- Egg Production;
- business AI insights.

Keep interface simple.

---

# 130. PHASE 6 — PEOPLE ADMINISTRATION & HEALTH

Build:

- nationalities;
- citizenship cases;
- passport/residence processes;
- vaccinations;
- health visits;
- health matters;
- sensitive permissions;
- administrative deadlines;
- Coach process guidance.

---

# 131. PHASE 7 — SCHOOL ADMINISTRATION

Build administrative school functions only.

Include SkillQuest integration placeholder/API mapping.

Do not duplicate learning functionality.

---

# 132. PHASE 8 — ASSETS, MAINTENANCE & SAFETY EXPANSION

Build:

- detailed assets;
- scheduled maintenance;
- QR support;
- inspections;
- safety procedures;
- emergency procedures;
- inventory enhancements;
- vehicle administration.

Only add complexity that has demonstrated value.

---

# 133. PHASE 9 — ADVANCED KALAHARI COACH

Build/improve:

- voice notes;
- high-quality speech transcription;
- voice responses;
- conversational workflow completion;
- stronger semantic search;
- deeper cross-module reasoning;
- personalized coaching;
- pattern detection;
- meeting transcription;
- smarter recommendations.

---

# 134. PHASE 10 — REAL-TIME VOICE & FUTURE MEMORY INPUTS

When technically appropriate:

- real-time two-way voice;
- multimodal observation ingestion;
- connected device inputs;
- wearable integration interfaces;
- external service ingestion.

All passive/continuous data ingestion must respect:

- authorization;
- consent;
- privacy;
- retention;
- local legal requirements.

---

# 135. BACKUP IMPLEMENTATION PHASE

Do not postpone backup until the end.

Database and file backup protection must begin early.

As soon as meaningful user data exists:

- configure automatic database backup;
- implement backup status monitoring;
- design external archive integration;
- document restore process.

Backup failure becomes high-priority administrative issue.

---

# 136. DATA MIGRATIONS

Use proper database migrations.

Never manually modify production schema in ways that cannot be reproduced.

Maintain:

- schema history;
- migration scripts;
- seed/reference data separately from personal user data.

---

# 137. TESTING STRATEGY

Use:

- unit tests for business rules;
- integration tests for API/services;
- permission tests;
- workflow tests;
- financial calculation tests;
- AI structured-output validation tests;
- end-to-end tests for critical flows.

High-priority test areas:

- authorization;
- approvals;
- financial totals;
- person relationships;
- document permissions;
- critical issue persistence;
- backup/restore.

---

# 138. AI FAILURE SAFETY

If AI service fails:

The application must still permit manual operation.

Structured data must remain accessible.

AI failure must never corrupt records.

If AI output is invalid:

- reject structured action;
- ask again;
- allow manual completion.

---

# 139. DUPLICATE PREVENTION

Before creating important records, check likely duplicates.

Examples:

- same receipt;
- same document;
- same person;
- same funds request;
- same maintenance issue.

AI may warn:

“This appears similar to the maintenance request created yesterday. Add this update to the existing request instead?”

---

# 140. RELATIONSHIP LINKING

A real-world action may relate to multiple entities.

Example:

Medical appointment:

Person
+ Event
+ Expense
+ Document
+ Health Matter
+ Transportation

Do not duplicate the core record unnecessarily.

Use relationships.

---

# 141. ARCHITECTURE SUMMARY

Conceptual layers:

## Presentation

Mobile-first responsive UI

## Kalahari Coach

Conversational AI

## Action Center

Human attention and approvals

## Workflow Engine

Deterministic processes

## Domain Services

People
Finance
Projects
Documents
Businesses
School
Assets

## Kalahari Memory

Permission-controlled retrieval and institutional history

## Data Layer

PostgreSQL

## File Layer

Object Storage

## Backup Layer

Database + object copies + external archive

---

# 142. PRODUCT SUCCESS METRICS

Success is not measured by number of features.

Measure:

- percentage of common actions completed through Coach;
- time required to submit request;
- time required to record expense;
- time required to find document;
- overdue critical issues;
- missed expirations;
- unresolved maintenance;
- funds unreconciled;
- user activity;
- feature abandonment;
- repetitive manual entry.

If users avoid a workflow because it is cumbersome, redesign it.

---

# 143. TARGET EXPERIENCE

An ordinary user should be able to open Kalahari and say:

“What do I need to do today?”

and receive an excellent personalized answer.

They should then be able to discuss the day with Kalahari Coach:

- resolve problems;
- create actions;
- provide updates;
- request money;
- upload documents;
- organize events;
- answer questions;
- receive recommendations.

By the end of the conversation, Kalahari should have quietly organized all relevant structured records.

The user should not need to perform administrative cleanup afterward.

---

# 144. LONG-TERM VISION

Kalahari Coach should gradually become the household and organization’s trusted institutional memory and operational advisor.

It should remember useful authorized history across years.

It should learn from actual outcomes.

It should eventually help answer:

- What worked before?
- What usually goes wrong?
- Which supplier performs best?
- Which machine breaks most often?
- Which business produces the strongest returns?
- What documents will soon need action?
- What should we focus on today?
- Which projects are blocked?
- What can be combined to save a city trip?
- What decision did we make last year?
- How did we complete this government process previously?

The system should preserve useful knowledge even when individual people forget or leave.

---

# 145. FINAL BUILD PRINCIPLES

Always follow these rules:

1. AI-first.
2. Mobile-first.
3. Workflow-first.
4. Permission-first.
5. Data durability first.
6. Minimum manual entry.
7. One-entry whenever possible.
8. Ask only what is missing.
9. AI proposes; workflow validates.
10. Permanent records remain factual.
11. Do not preserve unnecessary conversational noise.
12. Do not create bureaucracy.
13. Avoid duplicate functionality.
14. Keep common actions extremely simple.
15. Advanced functionality must remain available to administrators.
16. Every important action must have traceability.
17. Kalahari Coach must never bypass permissions.
18. Backups must be testable and recoverable.
19. No phase is complete until it actually works end-to-end.
20. Do not proceed to the next major phase while the previous phase contains significant broken or placeholder functionality.

---

# 146. INITIAL REPLIT INSTRUCTION

After reading this entire specification:

DO NOT attempt to implement all phases simultaneously.

First:

1. analyze the entire architecture;
2. propose the database/domain model needed to support the complete long-term system;
3. identify reusable platform primitives;
4. identify risks or contradictions;
5. preserve extensibility for later phases;
6. then implement **Phase 1 only**.

Do not create placeholder versions of later phases merely to make the application appear complete.

Build the foundation correctly.

Before implementing Phase 1, present a concise implementation plan including:

- proposed technical stack;
- database entities required immediately;
- future entities anticipated;
- authentication strategy;
- authorization strategy;
- AI tool/action architecture;
- object-storage architecture;
- workflow-state architecture;
- audit architecture;
- localization approach;
- test strategy.

Then implement Phase 1.

At completion of Phase 1, run and report all acceptance tests before proposing Phase 2.

---

# 147. PHASE 1 FINAL DELIVERY REQUIREMENT

At the end of Phase 1 provide a report similar to:

### Phase 1 Complete

Implemented:

- Authentication
- Mobile-first UI
- People
- Locations
- Departments
- Roles and permissions
- PostgreSQL persistence
- Object storage foundation
- Kalahari Coach
- AI structured actions
- Action Center foundation
- Inbox
- Audit history
- Localization foundation

Verified:

- Type checks
- Database schema
- API health
- Unauthorized access rejection
- Server-side permissions
- persistence after restart
- AI-created Task
- AI-created Event
- mobile rendering
- desktop rendering

Then recommend the next implementation milestone.

Do not simply say “complete” without verification.

---

# 148. CORE PRODUCT STATEMENT

**Kalahari Family is a private AI-first household and operations platform that organizes people, property, administration, documents, finances, businesses, school administration, projects, maintenance, transportation, safety and long-term organizational memory through one secure system centered around Kalahari Coach.**

Kalahari Coach should make the system feel less like software and more like having a highly organized, knowledgeable and proactive personal advisor who knows what the user is responsible for, remembers relevant authorized history, helps the user decide what matters, and quietly converts conversations into properly structured operational records.