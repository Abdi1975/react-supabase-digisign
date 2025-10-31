flowchart TD
    Start[Start] --> Login[User Login]
    Login --> AuthCheck[Authentication Successful]
    AuthCheck --> RoleDecision{Role Is Admin}
    RoleDecision -->|Yes| AdminDash[Admin Dashboard]
    RoleDecision -->|No| UserDash[User Dashboard]
    AdminDash --> TemplateMgmt[Manage Templates]
    AdminDash --> DocsList[View Documents]
    UserDash --> DocsList
    TemplateMgmt --> NewTemplate[Create Template]
    DocsList --> DocDetails[Select Document]
    DocDetails --> DocEditor[Fill Document]
    DocDetails --> ChatPanel[Open Chat]
    DocEditor --> SignatureCanvas[Sign Document]
    SignatureCanvas --> UploadSignature[Upload Signature]
    UploadSignature --> GeneratePDF[Generate PDF]
    GeneratePDF --> DownloadPDF[Download Signed PDF]
    ChatPanel -->|Real time| ChatPanel