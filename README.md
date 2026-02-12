# Estate Management Module

A modern React application for managing estates, residents, and guests. Built with React, TypeScript, and Tailwind CSS.

## Features

- Dashboard with key metrics and recent activity
- Estate management (add, edit, delete estates)
- Resident management (add, edit, delete residents)
- Guest management (check-in, check-out)
- Reports and analytics
- Modern and responsive UI

## Tech Stack

- React 18
- TypeScript
- React Router v6
- Tailwind CSS
- React Icons
- date-fns

## Getting Started

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd estate-module
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Project Structure

```
src/
  ├── components/         # Reusable UI components
  │   ├── ui/            # Basic UI components (Button, Input, etc.)
  │   └── MainLayout.tsx # Main layout with sidebar and topbar
  ├── hooks/             # Custom React hooks
  ├── routes/            # Route components
  │   └── EstateModule/  # Estate module components
  ├── types/             # TypeScript type definitions
  ├── App.tsx           # Main App component
  └── index.tsx         # Entry point
```

## Available Scripts

- `npm start` - Runs the app in development mode
- `npm test` - Launches the test runner
- `npm run build` - Builds the app for production
- `npm run eject` - Ejects from Create React App

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details. 