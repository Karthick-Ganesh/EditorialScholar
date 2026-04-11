The Editorial Scholar 
1. Executive Summary 
The Editorial Scholar is a web-based platform designed for academic and literary 
communities. It transcends standard book tracking by introducing deep, qualitative review 
metrics, dynamic prerequisite mapping, and a peer-to-peer (P2P) physical book lending 
network. Overall it acts like a book review and critics platform with advanced features! 
The platform is engineered to foster a culture of shared knowledge, allowing users to 
discover volumes through an AI-inspired recommendation algorithm, track their mastery 
across disciplines, and borrow physical books from scholars in their vicinity. 
2. Technology Stack & Architecture 
• Frontend Framework: React.js (Functional Components, Hooks) 
• Routing: react-router-dom (v6) for Client-Side Routing 
• State Management: React Context API (AuthContext) combined with localStorage 
for session persistence. 
• Styling: Tailwind CSS combined with deeply integrated inline-styling for dynamic, 
Javascript-driven theme overrides. 
• Backend / API: json-server providing a fully mocked RESTful API (GET, POST, 
PATCH, DELETE) running locally on port 3001. 
2.1 Architectural Highlights 
• Optimistic UI Updates: Used in the upvoting mechanism to provide immediate visual 
feedback while the background network request processes. 
• Chameleon UI Theming: The application utilizes a Javascript-driven layout engine 
that completely alters the DOM's colour variables based on the active book's genre, 
providing a highly immersive, dark-mode user experience per category. 
• Component Segregation: Strict separation of primitive components (Shimmers, 
Modals, Buttons) from complex layout containers. 
3. Core Modules & Features 
3.1 Sign Up & Login (/login, /signup) 
• What it does: Allows users to create an account and log in safely. 
• How it works: 
o Password Checking: The app automatically checks if a password is strong 
enough (looking for length, capital letters, and numbers) before letting a user 
sign up. 
o Smart Redirects: If a logged-out user tries to visit a private page (like their 
profile), the app sends them to the login screen first, then automatically brings 
them right back to where they wanted to go after they log in. 
o Remember Me: It saves the user's session safely in the browser. This means if 
the user accidentally refreshes the page, they don't have to log in all over again. 
3.2 The Home Page Dashboard (/) 
• What it does: The main landing page where users can browse different book 
categories and see what is currently popular. 
• How it works: 
o Trending Books: The system looks at all the books in the database, checks their 
engagement scores, and automatically displays the top three highest-rated books 
at the top of the page. 
o Instant Search: As soon as a user starts typing in the search bar, the list of 
books updates instantly to match the title or author. It does this without needing 
to click a "Search" button or reload the page. 
3.3 Book Details & Reviews (/books/:id) 
• What it does: Shows everything about a specific book, including summaries of what 
other readers thought, and allows users to leave their own reviews. 
• How it works: 
o Smart Scoring: Instead of just showing a list of reviews, the app calculates an 
average score for specific categories, like how "Actionable" the advice is or 
how much it "Shifts your Perspective." 
o Tag Counting: It looks at all the tags reviewers have used (like "Academic" or 
"Beginner-Friendly") and counts them up to show the most common ones at the 
top. 
o Review Form: A pop-up form that makes sure users fill out all the necessary 
ratings and state whether they are willing to lend the book out before they can 
submit their critique. 
4. Advanced Interactive Features 
4.1 The Archive Oracle (/oracle) 
• Functionality: A highly interactive recommendation engine that mathematically 
matches users to books based on specific rating dimensions. 
• Algorithm Design: To calculate the similarity between a user's target preference and a 
book's aggregate rating, the engine uses the Euclidean Distance formula across a 2D 
plane (Actionable Advice vs. Perspective Shift). 
�
� = √(𝐴𝑏𝑜𝑜𝑘 − 𝐴𝑡𝑎𝑟𝑔𝑒𝑡)2 + (𝑆𝑏𝑜𝑜𝑘 − 𝑆𝑡𝑎𝑟𝑔𝑒𝑡)2
• Where A is Actionable Advice and S is Perspective Shift. 
• The maximum possible distance 
�
�max = √(52+ 52)
≈7.07 
The proximity score is calculated by normalizing this distance into a percentage, 
which is then weighted (70% mathematical proximity, 30% tag matching) to generate 
a final Match Score. 
4.2 Feature B: The Prerequisite Skill Tree (/skill-tree) 
• What it does: A visual, interactive map that shows users which "beginner" books they 
should read before tackling more "advanced" ones. It looks and feels like a skill tree 
from a video game. 
• How it works: 
o Automatic Leveling: The code automatically reads the database and figures out 
which books are foundational (Level 1) and which ones require prior reading 
(Level 2, Level 3). It then spaces them out into neat, organized rows based on 
their difficulty. 
o Drawing the Connections: It automatically draws smooth, curved lines 
connecting a foundational book to its advanced follow-ups, making it easy to 
trace a reading path. 
o Progress Tracking: The sidebar calculates exactly how many books the user 
has read in different subjects (like Science & Tech or Narrative Fiction) and 
displays their real-time progress as filling percentage bars. 
4.3 Feature C: The Campus Lending Map (/lending-map) 
• What it does: A dashboard that helps users find physical copies of books that other 
students are willing to lend out in their local area. 
• How it works: 
o Connecting the Dots: The app automatically matches up three pieces of 
information to make this work: the book's details, the review (where the user 
checked the box saying they would lend it), and the owner's profile (to get their 
city and contact info). 
o Smart Location Filtering: It creates a drop-down list of all the cities where 
books are currently available. Even better, it checks the logged-in user's city and 
sets that as the default filter, instantly showing them books right in their own 
neighborhood as soon as they open the page. 
5. Database Schema Structure (db.json) 
The application relies on a relational NoSQL JSON structure containing three primary 
collections: 
1. users: Stores profile data, location (city), and authentication credentials. 
2. books: Stores immutable volume metadata (title, author, category, coverUrl). 
3. reviews: The central joining entity. Contains the foreign keys bookId and userId. It 
holds the qualitative arrays (accessibilityTags, prerequisites) and the passItOn object 
which drives the Campus Lending Map. 
6. Future Enhancements & Scalability 
While the current prototype effectively demonstrates complex frontend state management 
and algorithms, future iterations for production deployment would require: 
1. Backend Migration: Replacing json-server with a Node.js/Express or Django 
backend connected to a PostgreSQL or MongoDB database. 
2. Authentication Security: Implementing JWT (JSON Web Tokens) and bcrypt 
password hashing rather than plaintext localStorage. 
3. Pagination: Implementing offset/limit pagination on the /reviews and /books 
endpoints to handle thousands of concurrent records efficiently. 