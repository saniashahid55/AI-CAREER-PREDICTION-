import pandas as pd
import random
import numpy as np


NUM_ROWS = 1_000_000
OUTPUT_FILE = "career_prediction_tech_dataset_500mb.csv"


male_names = [
    "Ahmed", "Bilal", "Kashif", "Usman", "Shoaib", "Zeeshan", "Ali", "Hassan", "Imran", "Noman",
    "Faizan", "Saad", "Danish", "Owais", "Tahir", "Fahad", "Haris", "Shahzaib", "Ammar", "Asim",
    "Adeel", "Jawad", "Rehan", "Kamran", "Farhan", "Umair", "Waqas", "Zubair", "Hamza", "Yasir",
    "Adnan", "Junaid", "Salman", "Naveed", "Ibrahim", "Shayan", "Moiz", "Rizwan", "Ahsan", "Anas",
    "Arsalan", "Baber", "Basit", "Faisal", "Hafeez", "Haider", "Huzaifa", "Murtaza", "Sarmad", "Sarfaraz",
    "Shafqat", "Tariq", "Zakir", "Zohaib", "Talha", "Ayaz", "Iqbal", "Wasim", "Mehmood", "Sultan",
    "Irfan", "Khalid", "Younis", "Waqar", "Aqib", "Asad", "Jibran", "Muneeb", "Atif", "Nauman",
    "Furqan", "Hasnain", "Feroz", "Sibghat", "Shuja", "Saif", "Shahid", "Arham", "Rameez", "Kamil",
    "Noman", "Shehryar", "Taimoor", "Sameer", "Basil", "Usama", "Maaz", "Nashit", "Daniyal", "Ilyas",
    "Imtiaz", "Raza", "Qasim", "Khizar", "Abid", "Munir", "Hammad", "Zain", "Mustafa", "Shafiq",
    "Zarar", "Sohail", "Zeeshan", "Shujaat", "Aayan", "Karam", "Safeer", "Noman", "Areeb", "Talal",
    "Azhar", "Mirza", "Amaan", "Amir", "Hashir", "Zohaib", "Ahtesham", "Fazal", "Subhan", "Jahangir",
    "Sarim", "Rashid", "Umair", "Arif", "Shan", "Kabeer", "Samee", "Wali", "Obaid", "Faraz", "Shayan",
    "Adil", "Rafay", "Haseeb", "Ibtisam", "Noor", "Muaz", "Hamid", "Zeeshan", "Usaid", "Sibtain"
]


female_names = [
    "Ayesha", "Fatima", "Zainab", "Hira", "Iqra", "Maryam", "Sana", "Maham", "Areeba", "Amna",
    "Sadia", "Rabia", "Huma", "Khadija", "Noor", "Sumaira", "Aqsa", "Mehwish", "Laiba", "Mahnoor",
    "Mariam", "Nimra", "Anum", "Fariha", "Sahar", "Nida", "Nazia", "Bushra", "Hafsa", "Farah",
    "Lubna", "Saira", "Rida", "Komal", "Beenish", "Kinza", "Tooba", "Huda", "Aleena", "Zoya",
    "Minal", "Hania", "Sumbul", "Aiman", "Afshan", "Aamna", "Hareem", "Sundas", "Shehla", "Tanzeela",
    "Asma", "Faiza", "Shazia", "Tahira", "Samreen", "Yusra", "Nashit", "Sadia", "Ifrah", "Noreen",
    "Sania", "Fozia", "Sajida", "Sumbal", "Tehmina", "Shaista", "Aleha", "Marwa", "Ayla", "Javeria",
    "Shiza", "Mahira", "Romaisa", "Sehrish", "Zunaira", "Nashwa", "Zulekha", "Nimrah", "Shumaila",
    "Anosha", "Ishaal", "Zarqa", "Tabinda", "Afia", "Rameeza", "Hijab", "Abeer", "Fahmida", "Kanza",
    "Batool", "Humaira", "Zohra", "Jaweria", "Alina", "Shaheena", "Mahvish", "Fiza", "Esha", "Ghazala",
    "Shiza", "Naureen", "Hafiza", "Malika", "Ayla", "Lareb", "Neha", "Urooj", "Aqsa", "Sheeza",
    "Fariyal", "Tahreem", "Tayyaba", "Warda", "Amani", "Hoor", "Erum", "Ayat", "Laiba", "Saharish",
    "Areesha", "Nashmia", "Samia", "Meena", "Mussarat", "Kiran", "Saeeda", "Hooriya", "Nazish", "Alishba"
]


project_titles = [
    "AI Career Recommendation System", "Twitter Sentiment Analysis", "Blockchain Voting App",
    "Online Learning Portal", "Smart Home System with IoT", "E-commerce Website (Django)",
    "Rasa-based Chatbot", "Threat Detection in Cybersecurity", "Resume Parser with NLP",
    "Facial Recognition Attendance System", "Handwritten Digit Classifier", "Finance Tracker App",
    "Movie Recommendation System", "Real-time Chat Application", "Portfolio Website",
    "Job Matching Platform", "Voice Assistant App", "Document Summarizer (NLP)",
    "Real-Time Traffic Monitoring", "Spam Detection using ML", "Malware Classification",
    "Secure File Sharing App", "Weather Forecast App (API)", "Online Voting System", "HealthCare Chatbot",
    "Task Management Tool", "PDF Extractor with OCR", "Student Result Management System",
    "GPA Predictor", "Object Detection using YOLO", "License Plate Recognition",
    "Crop Yield Prediction", "Stock Market Predictor", "AI Interview Bot", "Face Mask Detector",
    "Gesture Controlled Robot", "Multiplayer Quiz App", "Freelancer Finder App", "Expense Splitter",
    "Recipe Recommendation System", "Personal Diary with Encryption", "Typing Speed Analyzer",
    "QR Code Generator", "Bluetooth Chat App", "Virtual Whiteboard", "Fake News Classifier",
    "Job Portal System", "Hospital Management System", "Portfolio Tracker", "Movie Ticket Booking",
    "Typing Test App", "Attendance App with Face Recognition", "Chat Application with Socket",
    "Online Food Ordering System", "News Aggregator", "Event Scheduler", "Image Caption Generator",
    "YouTube Video Downloader", "Password Manager", "Stock Market Dashboard", "Digital Clock Web App",
    "Calendar Reminder", "Online Compiler", "College Admission System", "LinkedIn Profile Scraper",
    "Cloud Storage App", "CV Builder", "To-do List App", "Currency Converter", "Meme Generator",
    "Web-based Calculator", "Online Bookstore", "Digital Library System", "AI Art Generator",
    "Virtual Classrooms", "Blogging Website", "Weather Data Analyzer", "News Classification",
    "Crime Rate Predictor", "School Fee System", "Portfolio Generator", "Instagram Clone",
    "E-learning Platform", "Quiz Generator", "Smart Irrigation System", "YouTube Sentiment App",
    "Multi-language Translator", "Resume Analyzer", "Online Voting System", "Real-time Bus Tracker",
    "GitHub Stats Tracker", "Fitness Tracker App", "Online Whiteboard", "Speech Emotion Detector"
]


hobbies_list = [
   'Gaming', 'Coding', 'Tech Blogging', 'Photography', 'Video Editing', 'Drawing', 'Sketching',
    'Gardening', 'Traveling', 'Vlogging', 'Podcasting', 'Volunteering', 'Public Speaking',
    'Cooking', 'Baking', 'Online Courses', 'Freelancing', 'UI Design', 'App Mockups',
    'Open Source Contribution', 'Reading Novels', 'Listening to Music', 'Playing Guitar', 'Cycling',
    'Football', 'Cricket', 'Basketball', 'Chess', 'Data Science Competitions', 'AI Experiments',
    'Smartphone Photography', 'Mobile Gaming', 'Blog Writing', 'Book Reviewing', 'Fitness', 'Yoga',
    'Karate', 'Journaling', 'Digital Illustration', 'Cloud Lab Practice', 'Arduino Tinkering',
    'Pen Testing Challenges', 'Social Media Management', 'Startup Research', 'Watching Documentaries',
    'History Reading', 'Logo Designing', 'Coding Contests', 'Kubernetes Practice', 'DevOps Tools',
    'Script Writing', 'Linux Customization', 'CTF Events', 'API Testing', 'Poetry Writing',
    'Interior Decoration', 'Pet Training', 'DIY Projects', 'Charity Work', 'Machine Learning Tuning',
    'Resume Building', 'Cybersecurity Labs', 'Running Tech Forums', 'Career Coaching',
    'Event Organizing', 'Animation', 'Poster Designing', 'Game Development', 'Writing Fiction',
    'Tech Memes', 'Flashcards', 'Learning Languages', 'Foreign Affairs Reading', 'Chess Tournaments',
    'Drone Flying', 'Digital Marketing', 'E-commerce Research', 'Infographic Design', 'Film Making',
    'Screenwriting', 'Robotics Projects', 'Voiceover Recording', 'Language Exchange',
    'E-sports Commentary', 'Creating Tutorials', 'Arduino Programming', 'Raspberry Pi Projects',
    'Participating in Hackathons', 'UX Research', 'Building WordPress Sites', 'Photography Editing',
    'Livestreaming', 'Mind Mapping', 'Digital Note Taking', '3D Modeling', '3D Printing',
    'Minecraft Modding', 'Tech Support Forums', 'Writing Tech Reviews', 'Creating Online Courses',
    'Stock Market Analysis', 'Studying Algorithms', 'Creating Infographics', 'VR Game Development',
    'Fantasy Sports', 'Music Production', 'Tinkering with PCs', 'Building Custom Keyboards',
    'Mechanical Repair', 'Calligraphy', 'Painting', 'Origami', 'Storyboarding', 'Learning Morse Code',
    'Watching Anime', 'Language Learning Apps', 'Tinkercad Projects', 'Self-hosting Web Services',
    'PC Building', 'Digital Journaling', 'Binge Watching Series', 'Running Linux Distros',
    'Studying Ethical Hacking', 'Online Gaming Communities'
]


career_targets = [
    'Software Engineer', 'Data Scientist', 'AI Engineer', 'Cybersecurity Analyst',
    'Web Developer', 'Mobile App Developer', 'DevOps Engineer', 'Cloud Architect',
    'ML Engineer', 'UI/UX Designer', 'Backend Developer', 'Frontend Developer',
    'Network Administrator', 'Systems Analyst', 'IT Support Specialist',
    'Database Administrator', 'Game Developer', 'Data Engineer', 'Product Manager', 'Security Engineer'
]

skills_list = [
   
    # Programming Languages
    'Python', 'Java', 'C++', 'C#', 'JavaScript', 'Go', 'Rust', 'Ruby', 'PHP', 'TypeScript', 'R',

    # Frontend
    'HTML', 'CSS', 'React', 'Angular', 'Vue.js', 'SASS', 'Bootstrap', 'Tailwind CSS',

    # Backend & Web
    'Node.js', 'Express.js', 'Django', 'Flask', 'ASP.NET', 'Spring Boot', 'Laravel', 'GraphQL', 'REST APIs',

    # Databases
    'SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'SQLite', 'Redis', 'Firebase', 'Cassandra',

    # DevOps & Cloud
    'Docker', 'Kubernetes', 'Jenkins', 'GitHub Actions', 'Terraform', 'AWS', 'Azure', 'GCP',
    'CI/CD', 'Nginx', 'Ansible',

    # Security & Networking
    'Linux', 'Networking', 'Cybersecurity', 'Penetration Testing', 'Burp Suite', 'Nmap',
    'Wireshark', 'Metasploit', 'OpenVAS', 'Wazuh', 'Snort',

    # AI/ML/Data Science
    'Machine Learning', 'Deep Learning', 'Computer Vision', 'Natural Language Processing',
    'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'Keras', 'PyTorch', 'OpenCV',
    'Data Visualization', 'Data Analysis', 'Matplotlib', 'Seaborn', 'NLTK', 'Transformers',

    # Software Engineering
    'Version Control (Git)', 'Agile Methodologies', 'Object-Oriented Programming',
    'Data Structures & Algorithms', 'Design Patterns', 'Software Testing', 'Unit Testing',
    'TDD', 'UML',

    # Other CS Concepts
    'Operating Systems', 'Computer Architecture', 'Embedded Systems', 'Cloud Security',
    'IoT', 'Web Security', 'Cryptography', 'Blockchain', 'AR/VR', 'Game Development',
    'Unity', 'Unreal Engine', 'API Development', 'Microservices', 'Message Queues (RabbitMQ, Kafka)'
]



personality_types = ['INTJ', 'ENTP', 'INFJ', 'ENFP', 'ISTJ', 'ISFJ', 'ESTP', 'ESFP']
dna_traits = ['Logical Thinker', 'Creative Thinker', 'Fast Learner', 'High Memory', 'Analytical Mind']
emotional_reactions = ['Happy', 'Excited', 'Neutral', 'Uninterested']


columns = [
    'Name', 'Gender', 'GPA', 'Skills', 'Internship Count', 'Projects',
    'Hobbies', 'Personality Type', 'DNA Cognitive Trait', 'Emotional Reaction', 'Target Career'
]

# Define career-specific skill requirements
career_skill_requirements = {
    'Software Engineer': ['Python', 'Java', 'C++', 'JavaScript', 'SQL', 'Git', 'Object-Oriented Programming', 'Data Structures & Algorithms'],
    'Data Scientist': ['Python', 'R', 'SQL', 'Machine Learning', 'Data Analysis', 'Pandas', 'NumPy', 'Data Visualization'],
    'AI Engineer': ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Computer Vision', 'Natural Language Processing'],
    'Cybersecurity Analyst': ['Linux', 'Networking', 'Cybersecurity', 'Penetration Testing', 'Python', 'Wireshark', 'Metasploit'],
    'Web Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'SQL', 'REST APIs'],
    'Mobile App Developer': ['Java', 'Swift', 'React Native', 'Flutter', 'Mobile Development', 'REST APIs'],
    'DevOps Engineer': ['Docker', 'Kubernetes', 'Jenkins', 'Linux', 'CI/CD', 'AWS', 'Azure', 'GCP'],
    'Cloud Architect': ['AWS', 'Azure', 'GCP', 'Docker', 'Kubernetes', 'Cloud Computing', 'Networking'],
    'ML Engineer': ['Python', 'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch', 'Data Analysis'],
    'UI/UX Designer': ['UI Design', 'UX Research', 'Figma', 'Adobe XD', 'HTML', 'CSS', 'JavaScript'],
    'Backend Developer': ['Python', 'Java', 'Node.js', 'SQL', 'REST APIs', 'Django', 'Spring Boot'],
    'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'Angular', 'Vue.js', 'SASS'],
    'Network Administrator': ['Networking', 'Linux', 'Windows Server', 'Cisco', 'Security', 'Cloud Computing'],
    'Systems Analyst': ['SQL', 'Data Analysis', 'Business Analysis', 'Project Management', 'Agile Methodologies'],
    'IT Support Specialist': ['Windows', 'Linux', 'Networking', 'Hardware', 'Troubleshooting', 'Customer Service'],
    'Database Administrator': ['SQL', 'MySQL', 'PostgreSQL', 'MongoDB', 'Database Design', 'Performance Tuning'],
    'Game Developer': ['C++', 'Unity', 'Unreal Engine', 'Game Development', '3D Modeling', 'C#'],
    'Data Engineer': ['Python', 'SQL', 'Data Warehousing', 'ETL', 'Big Data', 'Apache Spark', 'Hadoop'],
    'Product Manager': ['Agile Methodologies', 'Project Management', 'Data Analysis', 'Product Strategy', 'User Research'],
    'Security Engineer': ['Cybersecurity', 'Penetration Testing', 'Network Security', 'Python', 'Linux', 'Cloud Security']
}

# Define career-specific project types
career_project_types = {
    'Software Engineer': ['E-commerce Website', 'API Development', 'Microservices', 'System Design'],
    'Data Scientist': ['Data Analysis', 'Machine Learning', 'Predictive Modeling', 'Data Visualization'],
    'AI Engineer': ['AI Chatbot', 'Computer Vision', 'NLP', 'Deep Learning'],
    'Cybersecurity Analyst': ['Security Audit', 'Penetration Testing', 'Threat Detection', 'Network Security'],
    'Web Developer': ['Web Application', 'E-commerce', 'Blog', 'Portfolio Website'],
    'Mobile App Developer': ['Mobile App', 'Cross-platform App', 'Game App', 'Social Media App'],
    'DevOps Engineer': ['CI/CD Pipeline', 'Infrastructure as Code', 'Cloud Migration', 'Containerization'],
    'Cloud Architect': ['Cloud Migration', 'Microservices', 'Serverless Architecture', 'Cloud Security'],
    'ML Engineer': ['Machine Learning Model', 'AI Application', 'Predictive System', 'Recommendation Engine'],
    'UI/UX Designer': ['UI Design', 'UX Research', 'Design System', 'Prototype'],
    'Backend Developer': ['API Development', 'Database Design', 'Server Application', 'Microservices'],
    'Frontend Developer': ['Web Application', 'UI Component Library', 'Single Page App', 'Progressive Web App'],
    'Network Administrator': ['Network Setup', 'Security Implementation', 'Infrastructure Management'],
    'Systems Analyst': ['System Analysis', 'Business Process', 'Data Analysis', 'Requirement Gathering'],
    'IT Support Specialist': ['Help Desk System', 'Troubleshooting Guide', 'System Documentation'],
    'Database Administrator': ['Database Design', 'Data Migration', 'Performance Optimization'],
    'Game Developer': ['Game Development', 'Game Engine', '3D Game', 'Mobile Game'],
    'Data Engineer': ['ETL Pipeline', 'Data Warehouse', 'Big Data Processing', 'Data Integration'],
    'Product Manager': ['Product Strategy', 'Market Analysis', 'User Research', 'Product Roadmap'],
    'Security Engineer': ['Security System', 'Threat Detection', 'Security Audit', 'Penetration Testing']
}

def get_career_based_skills(career):
    """Get skills based on career with some randomness"""
    required_skills = career_skill_requirements[career]
    # Always include 3-4 required skills
    selected_skills = random.sample(required_skills, k=random.randint(3, 4))
    # Add 2-3 random skills
    other_skills = random.sample([s for s in skills_list if s not in required_skills], 
                               k=random.randint(2, 3))
    return selected_skills + other_skills

def get_career_based_projects(career):
    """Get projects based on career with some randomness"""
    career_projects = career_project_types[career]
    # Always include 1-2 career-specific projects
    selected_projects = random.sample(career_projects, k=random.randint(1, 2))
    # Add 1-2 random projects
    other_projects = random.sample([p for p in project_titles if p not in career_projects], 
                                 k=random.randint(1, 2))
    return selected_projects + other_projects

def get_career_based_gpa(career):
    """Get GPA based on career with some randomness"""
    # Different careers have different GPA expectations
    if career in ['AI Engineer', 'Data Scientist', 'ML Engineer']:
        return round(random.uniform(3.2, 4.0), 2)  # Higher GPA for AI/ML roles
    elif career in ['Software Engineer', 'Backend Developer', 'Frontend Developer']:
        return round(random.uniform(3.0, 4.0), 2)  # Good GPA for development roles
    else:
        return round(random.uniform(2.5, 3.8), 2)  # More varied for other roles

def get_career_based_internships(career):
    """Get internship count based on career with some randomness"""
    if career in ['AI Engineer', 'Data Scientist', 'ML Engineer']:
        return random.choices([1, 2, 3], weights=[0.2, 0.5, 0.3])[0]  # More likely to have internships
    elif career in ['Software Engineer', 'Backend Developer', 'Frontend Developer']:
        return random.choices([0, 1, 2, 3], weights=[0.1, 0.3, 0.4, 0.2])[0]
    else:
        return random.choices([0, 1, 2], weights=[0.3, 0.4, 0.3])[0]

def generate_rows(n):
    data = []
    for _ in range(n):
        # First, randomly select a career
        career = random.choice(career_targets)
        
        # Generate other attributes based on the career
        gender = random.choice(['Male', 'Female'])
        name = random.choice(male_names if gender == 'Male' else female_names)
        gpa = get_career_based_gpa(career)
        skills = ', '.join(get_career_based_skills(career))
        internship = get_career_based_internships(career)
        projects = ', '.join(get_career_based_projects(career))
        hobbies = ', '.join(random.sample(hobbies_list, k=random.randint(2, 4)))
        personality = random.choice(personality_types)
        dna = random.choice(dna_traits)
        emotion = random.choice(emotional_reactions)

        data.append([
            name, gender, gpa, skills, internship, projects,
            hobbies, personality, dna, emotion, career
        ])
    return pd.DataFrame(data, columns=columns)

# Run & Save
print("Generating 1 million tech records with meaningful career relationships...")
df = generate_rows(NUM_ROWS)
df.to_csv(OUTPUT_FILE, index=False)
print(f"✅ Dataset saved as {OUTPUT_FILE}")
