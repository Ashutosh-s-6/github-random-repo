🚀 GitHub Random Repo Finder

A simple web application that fetches and displays a random public GitHub repository based on the programming language selected by the user.

📌 Features

Select a programming language (JavaScript, Python, Java, etc.).

Fetches a random repository using the GitHub REST API.

Displays repository details:

📂 Repository Name

✍️ Owner

⭐ Stars

🔗 Direct link to repo

Clean, responsive UI.

🛠️ Tech Stack

HTML5 – Structure

CSS3 – Styling

JavaScript (Vanilla) – Functionality

GitHub REST API – Fetching repository data

📂 Project Structure
github-random-repo/
│── index.html        # Main HTML file
│── styles.css        # Styling
│── assets/
│   ├── app.js        # Main JavaScript logic
│   ├── languages.js  # List of supported languages


🔑 Setup Instructions

Clone this repository:

git clone https://github.com/your-username/github-random-repo.git
cd github-random-repo


Open index.html in your browser.

Select a language → Click Find Repo → Enjoy!

⚡ Optional: Use a GitHub Token

The app works without a token, but GitHub API has rate limits (60 requests/hour).

To increase the limit (up to 5000 requests/hour):

Create a Personal Access Token from GitHub.

Add it inside app.js:

const token = "your_github_token_here";
const headers = token ? { Authorization: `token ${token}` } : {};


Pass headers in your fetch request.

📸 Screenshot

<img width="1919" height="860" alt="image" src="https://github.com/user-attachments/assets/0c069139-5095-474e-b755-aa8241c022d3" />


🤝 Contributing

Contributions, issues, and feature requests are welcome!

Fork the repo

Create a new branch (feature-branch)

Commit changes and open a pull request

📜 License

This project is licensed under the MIT License – feel free to use and modify it.
