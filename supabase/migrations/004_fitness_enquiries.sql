-- NWIU Fit & Wellness: interest registrations are stored as enquiries of kind 'fitness'.
alter type enquiry_kind add value if not exists 'fitness';
