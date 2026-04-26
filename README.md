# E-Vote Frontend

A modern, secure, and user-friendly frontend application for online voting systems built with React and Vite.

## 🎯 Overview

E-Vote Frontend is a responsive web application that provides a seamless voting experience for users. It features real-time vote tracking, secure authentication, and an intuitive interface designed for accessibility and ease of use.

## ✨ Features

- **User Authentication**: Secure login and registration system
- **Responsive Design**: Mobile-friendly interface that works on all devices
- **Real-time Updates**: Live vote tracking and results
- **Accessible UI**: WCAG compliant design
- **Secure Voting**: End-to-end encrypted voting process
- **Admin Dashboard**: Manage elections and view analytics
- **Multi-language Support**: Internationalization ready

## 🚀 Quick Start

### Prerequisites

- Node.js (v14.0 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/ramansh18/e-vote-frontend.git
   cd e-vote-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Update `.env.local` with your configuration:
   ```
   VITE_API_URL=http://localhost:3000
   VITE_APP_NAME=E-Vote
   ```

4. **Start the development server**
   ```bash
   npm run dev
   ```

   The application will be available at `http://localhost:5173`

## 📦 Build

### Development Build
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Preview Production Build
```bash
npm run preview
```

## 🧪 Testing

```bash
# Run tests
npm run test

# Run tests with coverage
npm run test:coverage
```

## 📁 Project Structure

```
e-vote-frontend/
├── src/
│   ├── components/        # Reusable React components
│   ├── pages/            # Page components
│   ├── services/         # API service calls
│   ├── hooks/            # Custom React hooks
│   ├── utils/            # Utility functions
│   ├── styles/           # CSS/SCSS files
│   ├── App.jsx           # Main App component
│   └── main.jsx          # Application entry point
├── public/               # Static assets
├── .env.example          # Environment variables template
├── vite.config.js        # Vite configuration
└── package.json          # Project dependencies
```

## 🛠️ Tech Stack

- **Frontend Framework**: React 18+
- **Build Tool**: Vite
- **Styling**: CSS3 / Tailwind CSS
- **State Management**: Redux / Context API
- **HTTP Client**: Axios
- **Testing**: Vitest / Jest
- **Linting**: ESLint
- **Formatting**: Prettier

## 🔐 Security Considerations

- All voting data is transmitted over HTTPS
- User authentication tokens are stored securely
- Voting process implements end-to-end encryption
- SQL injection and XSS protections in place
- Regular security audits recommended

## 📡 API Integration

This frontend connects to the E-Vote backend API. Ensure the backend server is running before starting the frontend.

### API Endpoints

- **Authentication**: `/api/auth/*`
- **Elections**: `/api/elections/*`
- **Votes**: `/api/votes/*`
- **Results**: `/api/results/*`

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

Please ensure your code follows our coding standards and includes appropriate tests.

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 👥 Author

**Ramansh**
- GitHub: [@ramansh18](https://github.com/ramansh18)

## 📧 Support

For support, email support@e-vote.com or open an issue on the GitHub repository.

## 🔗 Related Projects

- [E-Vote Backend](https://github.com/ramansh18/e-vote-backend)
- [E-Vote Documentation](https://github.com/ramansh18/e-vote-docs)

## 📋 Changelog

See [CHANGELOG.md](CHANGELOG.md) for a list of changes in each release.

---

**Happy Voting! 🗳️**
