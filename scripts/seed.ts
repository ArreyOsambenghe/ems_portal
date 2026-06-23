export const seedData = {
  "departments": [
    {
      "_id": "dept-1",
      "_type": "department",
      "name": "Software Engineering / Génie Logiciel",
      "code": "SE"
    },
    {
      "_id": "dept-2",
      "_type": "department",
      "name": "Network Administration / Administration Réseau",
      "code": "NA"
    },
    {
      "_id": "dept-3",
      "_type": "department",
      "name": "Cybersecurity / Cybersécurité",
      "code": "CS"
    }
  ],
  "users": [
    {
      "_id": "user-1",
      "_type": "user",
      "name": "Admin Tabi",
      "email": "admin.tabi@kbui.cm",
      "password": "hashed_password_123",
      "role": "admin",
      "bio": "System administrator for KBUI. Administrateur système pour KBUI.",
      "department": { "_type": "reference", "_ref": "dept-1" },
      "createdAt": "2024-01-10T08:00:00Z"
    },
    {
      "_id": "user-2",
      "_type": "user",
      "name": "Prof. Marie Ngono",
      "email": "m.ngono@kbui.cm",
      "password": "hashed_password_123",
      "role": "teacher",
      "bio": "Senior lecturer in Software Engineering. Passionnée par le développement web.",
      "department": { "_type": "reference", "_ref": "dept-1" },
      "createdAt": "2024-01-15T09:30:00Z"
    },
    {
      "_id": "user-3",
      "_type": "user",
      "name": "Dr. Jean Foka",
      "email": "j.foka@kbui.cm",
      "password": "hashed_password_123",
      "role": "teacher",
      "bio": "Expert in Network Administration and routing. Expert en administration réseau et routage.",
      "department": { "_type": "reference", "_ref": "dept-2" },
      "createdAt": "2024-01-16T10:15:00Z"
    },
    {
      "_id": "user-4",
      "_type": "user",
      "name": "Dr. Paul Arrey",
      "email": "p.arrey@kbui.cm",
      "password": "hashed_password_123",
      "role": "teacher",
      "bio": "Cybersecurity researcher. Chercheur en cybersécurité et cryptographie.",
      "department": { "_type": "reference", "_ref": "dept-3" },
      "createdAt": "2024-01-18T14:20:00Z"
    },
    {
      "_id": "user-5",
      "_type": "user",
      "name": "Alain Boma",
      "email": "a.boma@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "First year SE student. Étudiant en première année de GL.",
      "department": { "_type": "reference", "_ref": "dept-1" },
      "createdAt": "2024-09-01T08:00:00Z"
    },
    {
      "_id": "user-6",
      "_type": "user",
      "name": "Sophie Mvogo",
      "email": "s.mvogo@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "Aspiring software engineer. Future ingénieure logicielle.",
      "department": { "_type": "reference", "_ref": "dept-1" },
      "createdAt": "2024-09-02T10:00:00Z"
    },
    {
      "_id": "user-7",
      "_type": "user",
      "name": "Marc Nji",
      "email": "m.nji@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "Tech enthusiast from Yaoundé. Passionné de tech.",
      "department": { "_type": "reference", "_ref": "dept-1" },
      "createdAt": "2024-09-03T11:30:00Z"
    },
    {
      "_id": "user-8",
      "_type": "user",
      "name": "Luc Tagne",
      "email": "l.tagne@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "Interested in mobile apps. Intéressé par le développement mobile.",
      "department": { "_type": "reference", "_ref": "dept-1" },
      "createdAt": "2024-09-04T09:45:00Z"
    },
    {
      "_id": "user-9",
      "_type": "user",
      "name": "Blandine Kom",
      "email": "b.kom@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "Network administration student. Étudiante en réseaux.",
      "department": { "_type": "reference", "_ref": "dept-2" },
      "createdAt": "2024-09-05T14:10:00Z"
    },
    {
      "_id": "user-10",
      "_type": "user",
      "name": "Cyrille Ndiambei",
      "email": "c.ndiambei@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "Future network architect. Futur architecte réseau.",
      "department": { "_type": "reference", "_ref": "dept-2" },
      "createdAt": "2024-09-06T15:20:00Z"
    },
    {
      "_id": "user-11",
      "_type": "user",
      "name": "Chantal Mbarga",
      "email": "c.mbarga@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "Cybersecurity student. Étudiante en cybersécurité.",
      "department": { "_type": "reference", "_ref": "dept-3" },
      "createdAt": "2024-09-07T08:50:00Z"
    },
    {
      "_id": "user-12",
      "_type": "user",
      "name": "Hervé Abena",
      "email": "h.abena@student.kbui.cm",
      "password": "hashed_password_123",
      "role": "student",
      "bio": "Learning about ethical hacking. Apprenti hacker éthique.",
      "department": { "_type": "reference", "_ref": "dept-3" },
      "createdAt": "2024-09-08T13:40:00Z"
    }
  ],
  "courses": [
    {
      "_id": "course-1",
      "_type": "course",
      "title": "Software Engineering / Génie Logiciel",
      "code": "SE101",
      "description": "Introduction to software development lifecycle. Introduction au cycle de vie du développement logiciel.",
      "teacher": { "_type": "reference", "_ref": "user-2" },
      "department": { "_type": "reference", "_ref": "dept-1" },
      "semester": "1",
      "academicYear": "2024-2025"
    },
    {
      "_id": "course-2",
      "_type": "course",
      "title": "Web Development / Développement Web",
      "code": "SE102",
      "description": "Learn HTML, CSS, and JS. Apprenez le HTML, CSS et JS.",
      "teacher": { "_type": "reference", "_ref": "user-2" },
      "department": { "_type": "reference", "_ref": "dept-1" },
      "semester": "1",
      "academicYear": "2024-2025"
    },
    {
      "_id": "course-3",
      "_type": "course",
      "title": "Mobile Development / Développement Mobile",
      "code": "SE201",
      "description": "Building apps for Android and iOS. Création d'applications mobiles.",
      "teacher": { "_type": "reference", "_ref": "user-2" },
      "department": { "_type": "reference", "_ref": "dept-1" },
      "semester": "2",
      "academicYear": "2024-2025"
    },
    {
      "_id": "course-4",
      "_type": "course",
      "title": "Network Administration / Administration Réseau",
      "code": "NA101",
      "description": "Fundamentals of networking. Fondamentaux des réseaux.",
      "teacher": { "_type": "reference", "_ref": "user-3" },
      "department": { "_type": "reference", "_ref": "dept-2" },
      "semester": "1",
      "academicYear": "2024-2025"
    },
    {
      "_id": "course-5",
      "_type": "course",
      "title": "Introduction to Cybersecurity / Intro à la Cybersécurité",
      "code": "CS101",
      "description": "Basics of info security. Bases de la sécurité informatique.",
      "teacher": { "_type": "reference", "_ref": "user-4" },
      "department": { "_type": "reference", "_ref": "dept-3" },
      "semester": "1",
      "academicYear": "2024-2025"
    },
    {
      "_id": "course-6",
      "_type": "course",
      "title": "Database Systems / Systèmes de Bases de Données",
      "code": "SE103",
      "description": "SQL and NoSQL databases. Bases de données SQL et NoSQL.",
      "teacher": { "_type": "reference", "_ref": "user-2" },
      "department": { "_type": "reference", "_ref": "dept-1" },
      "semester": "2",
      "academicYear": "2024-2025"
    }
  ],
  "assignments": [
    {
      "_id": "assign-1",
      "_type": "assignment",
      "title": "SE Project Proposal / Proposition de Projet GL",
      "description": "Submit a 2-page project proposal. Soumettez une proposition de 2 pages.",
      "course": { "_type": "reference", "_ref": "course-1" },
      "dueDate": "2024-10-15T23:59:00Z",
      "maxScore": 100
    },
    {
      "_id": "assign-2",
      "_type": "assignment",
      "title": "HTML/CSS Portfolio",
      "description": "Create a personal portfolio website. Créez un site web personnel.",
      "course": { "_type": "reference", "_ref": "course-2" },
      "dueDate": "2024-11-01T23:59:00Z",
      "maxScore": 100
    },
    {
      "_id": "assign-3",
      "_type": "assignment",
      "title": "JavaScript Interactive Form",
      "description": "Build a form with JS validation. Formulaire avec validation JS.",
      "course": { "_type": "reference", "_ref": "course-2" },
      "dueDate": "2024-11-15T23:59:00Z",
      "maxScore": 100
    },
    {
      "_id": "assign-4",
      "_type": "assignment",
      "title": "React Native Prototype",
      "description": "Submit your mobile app UI prototype. Soumettez votre prototype d'interface.",
      "course": { "_type": "reference", "_ref": "course-3" },
      "dueDate": "2025-03-10T23:59:00Z",
      "maxScore": 100
    },
    {
      "_id": "assign-5",
      "_type": "assignment",
      "title": "Subnetting Exercise / Exercice de Sous-réseaux",
      "description": "Solve the subnetting problems provided. Résolvez les problèmes donnés.",
      "course": { "_type": "reference", "_ref": "course-4" },
      "dueDate": "2024-10-20T23:59:00Z",
      "maxScore": 100
    },
    {
      "_id": "assign-6",
      "_type": "assignment",
      "title": "Packet Tracer Topology",
      "description": "Build the enterprise topology in Packet Tracer.",
      "course": { "_type": "reference", "_ref": "course-4" },
      "dueDate": "2024-12-05T23:59:00Z",
      "maxScore": 100
    },
    {
      "_id": "assign-7",
      "_type": "assignment",
      "title": "Cyber Threat Report / Rapport de Menaces",
      "description": "Write a report on recent phishing trends. Rapport sur le phishing.",
      "course": { "_type": "reference", "_ref": "course-5" },
      "dueDate": "2024-11-20T23:59:00Z",
      "maxScore": 100
    },
    {
      "_id": "assign-8",
      "_type": "assignment",
      "title": "SQL Queries Assignment / Requêtes SQL",
      "description": "Write SQL queries for the HR database schema.",
      "course": { "_type": "reference", "_ref": "course-6" },
      "dueDate": "2025-04-15T23:59:00Z",
      "maxScore": 100
    }
  ],
  "submissions": [
    {
      "_id": "sub-1",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-5" },
      "assignment": { "_type": "reference", "_ref": "assign-1" },
      "submittedAt": "2024-10-12T14:30:00Z",
      "grade": 85,
      "feedback": "Good proposal, clear objectives. Bonne proposition.",
      "status": "graded"
    },
    {
      "_id": "sub-2",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-6" },
      "assignment": { "_type": "reference", "_ref": "assign-1" },
      "submittedAt": "2024-10-14T09:15:00Z",
      "grade": null,
      "feedback": null,
      "status": "submitted"
    },
    {
      "_id": "sub-3",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-7" },
      "assignment": { "_type": "reference", "_ref": "assign-2" },
      "submittedAt": "2024-10-28T16:45:00Z",
      "grade": 92,
      "feedback": "Excellent design and responsive layout. Excellent design.",
      "status": "graded"
    },
    {
      "_id": "sub-4",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-8" },
      "assignment": { "_type": "reference", "_ref": "assign-2" },
      "submittedAt": "2024-10-30T11:20:00Z",
      "grade": 78,
      "feedback": "Good effort, but missing some CSS styles. Bon effort mais styles manquants.",
      "status": "graded"
    },
    {
      "_id": "sub-5",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-9" },
      "assignment": { "_type": "reference", "_ref": "assign-5" },
      "submittedAt": "2024-10-18T08:10:00Z",
      "grade": null,
      "feedback": null,
      "status": "submitted"
    },
    {
      "_id": "sub-6",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-10" },
      "assignment": { "_type": "reference", "_ref": "assign-5" },
      "submittedAt": "2024-10-19T13:25:00Z",
      "grade": 88,
      "feedback": "Accurate subnet calculations. Calculs précis.",
      "status": "graded"
    },
    {
      "_id": "sub-7",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-11" },
      "assignment": { "_type": "reference", "_ref": "assign-7" },
      "submittedAt": "2024-11-18T10:05:00Z",
      "grade": null,
      "feedback": null,
      "status": "submitted"
    },
    {
      "_id": "sub-8",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-12" },
      "assignment": { "_type": "reference", "_ref": "assign-7" },
      "submittedAt": "2024-11-19T14:50:00Z",
      "grade": 95,
      "feedback": "Very thorough analysis of current threats. Analyse très approfondie.",
      "status": "graded"
    },
    {
      "_id": "sub-9",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-5" },
      "assignment": { "_type": "reference", "_ref": "assign-8" },
      "submittedAt": "2025-04-10T09:30:00Z",
      "grade": null,
      "feedback": null,
      "status": "submitted"
    },
    {
      "_id": "sub-10",
      "_type": "submission",
      "student": { "_type": "reference", "_ref": "user-6" },
      "assignment": { "_type": "reference", "_ref": "assign-8" },
      "submittedAt": "2025-04-12T16:15:00Z",
      "grade": 80,
      "feedback": "Queries work well, but could be optimized. Requêtes fonctionnelles.",
      "status": "graded"
    }
  ],
  "notifications": [
    {
      "_id": "notif-1",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-5" },
      "message": "Your submission for SE Project Proposal / Proposition de Projet GL has been graded. Score: 85/100",
      "read": false,
      "createdAt": "2024-10-16T09:00:00Z"
    },
    {
      "_id": "notif-2",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-7" },
      "message": "Your submission for HTML/CSS Portfolio has been graded. Score: 92/100",
      "read": true,
      "createdAt": "2024-11-02T10:15:00Z"
    },
    {
      "_id": "notif-3",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-8" },
      "message": "Your submission for HTML/CSS Portfolio has been graded. Score: 78/100",
      "read": false,
      "createdAt": "2024-11-02T11:00:00Z"
    },
    {
      "_id": "notif-4",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-10" },
      "message": "Your submission for Subnetting Exercise / Exercice de Sous-réseaux has been graded. Score: 88/100",
      "read": true,
      "createdAt": "2024-10-22T14:30:00Z"
    },
    {
      "_id": "notif-5",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-12" },
      "message": "Your submission for Cyber Threat Report / Rapport de Menaces has been graded. Score: 95/100",
      "read": false,
      "createdAt": "2024-11-22T08:45:00Z"
    },
    {
      "_id": "notif-6",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-6" },
      "message": "Your submission for SQL Queries Assignment / Requêtes SQL has been graded. Score: 80/100",
      "read": false,
      "createdAt": "2025-04-16T10:20:00Z"
    },
    {
      "_id": "notif-7",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-2" },
      "message": "System alert: Semester 1 grades are due next week. Alerte: Les notes du semestre 1 sont attendues.",
      "read": true,
      "createdAt": "2024-12-10T08:00:00Z"
    },
    {
      "_id": "notif-8",
      "_type": "notification",
      "recipient": { "_type": "reference", "_ref": "user-3" },
      "message": "System alert: Please update your course materials. Mettez à jour vos supports de cours.",
      "read": false,
      "createdAt": "2024-09-15T09:00:00Z"
    }
  ],
  "documents": [
    {
      "_id": "doc-1",
      "_type": "document",
      "title": "Student Handbook 2024 / Manuel de l'Étudiant",
      "category": "policy",
      "visibility": "all",
      "uploadedBy": { "_type": "reference", "_ref": "user-1" },
      "publishedAt": "2024-09-01T08:00:00Z"
    },
    {
      "_id": "doc-2",
      "_type": "document",
      "title": "Timetable S1 / Emploi du temps S1",
      "category": "timetable",
      "visibility": "all",
      "uploadedBy": { "_type": "reference", "_ref": "user-1" },
      "publishedAt": "2024-09-05T10:00:00Z"
    },
    {
      "_id": "doc-3",
      "_type": "document",
      "title": "Exam Guidelines / Directives d'examen",
      "category": "announcement",
      "visibility": "teacher",
      "uploadedBy": { "_type": "reference", "_ref": "user-1" },
      "publishedAt": "2024-12-01T09:30:00Z"
    },
    {
      "_id": "doc-4",
      "_type": "document",
      "title": "Course Registration Form / Fiche d'inscription",
      "category": "form",
      "visibility": "student",
      "uploadedBy": { "_type": "reference", "_ref": "user-1" },
      "publishedAt": "2024-09-10T14:00:00Z"
    }
  ]
};
