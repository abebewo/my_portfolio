## 🌍 Deployment Architecture

This portfolio is deployed using three different cloud platforms.

| Component | Hosting Platform | Technology |
|---|---|---|
| Frontend | GitHub Pages | HTML, CSS, JavaScript |
| Backend | Render | Node.js, Express.js |
| Database | TiDB Cloud | MySQL-compatible database |

### Frontend – GitHub Pages

The frontend is hosted on GitHub Pages. GitHub Actions automates deployment using the workflow configured in `.github/workflows/deploy.yml`.

### Backend – Render

The backend REST API is deployed on Render using Node.js and Express.js.

It handles:
- Contact form submissions.
- Administrator authentication.
- Contact message management.
- Dashboard statistics.
- Password management.

### Database – TiDB Cloud

TiDB Cloud hosts the portfolio database.

It stores:
- Administrator account information.
- Contact messages.
- Message timestamps.

### Application Communication

The frontend sends HTTP requests to the backend API hosted on Render. The backend communicates securely with the TiDB Cloud database.

Sensitive configuration values, including database credentials and JWT secrets, are stored in environment variables and must never be committed to GitHub.

### Production Configuration

For production deployment:

- Configure the frontend API URL to point to the Render backend.
- Configure the backend CORS origin to allow the GitHub Pages website.
- Configure the TiDB Cloud connection credentials in Render environment variables.
- Use HTTPS for production communication.
- Keep database credentials and JWT secrets private.
