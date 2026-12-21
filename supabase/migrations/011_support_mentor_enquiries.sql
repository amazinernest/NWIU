-- Rise, Recover & Thrive: support applications and mentor offers arrive as enquiries.
alter type enquiry_kind add value if not exists 'support';
alter type enquiry_kind add value if not exists 'mentor';
