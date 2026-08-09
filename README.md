# Modulus Todo

<p>
  A clean React Native To-Do application with authentication,
  task management, filtering, sorting, and a production backend.
</p>



A mobile To-Do application built with React Native CLI and TypeScript. The application provides user authentication and task management with a Node.js, Express, and MongoDB backend.

## Features

### Authentication
- User registration
- User login
- JWT-based authentication
- Protected task APIs
- Logout

### Task Management
- Create a task
- Add title and description
- Select task date and time
- Set deadline
- Set priority
- Select category
- Mark task as completed
- Delete tasks
- View task status

### Task Organization
- Search tasks
- Filter by status
- Filter by category
- Sort tasks
- Overdue task handling
- Task count display
- 
## Tech Stack

### Mobile App
- React Native CLI
- TypeScript
- React Navigation
- Axios
- AsyncStorage
- React Native Paper / Native UI components

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT
- Zod
- bcryptjs

### Deployment
- Backend: Render
- Database: MongoDB Atlas

## Application Flow

```text
React Native Android App
          |
          | HTTPS
          ↓
Render Backend API
          |
          ↓
MongoDB Atlas
```

## API

Production API:

```
https://modulustodoserver.onrender.com/api
```

Health check:

```
https://modulustodoserver.onrender.com/api/health
```

## Project Structure

```text
ModulusTodoMobile/
│
├── android/
├── src/
│   ├── components/
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   └── ...
├── screenshots/
│   ├── login.png
│   ├── home.png
│   ├── add-task.png
│   ├── category-filter.png
│   ├── completed-task.png
│   └── delete-confirmation.png
│
├── .gitignore
├── App.tsx
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Getting Started

### Prerequisites

Make sure the following are installed:

- Node.js
- JDK
- Android Studio
- Android SDK
- React Native CLI development environment

### Install Dependencies

```bash
npm install
```

### Start Metro

```bash
npx react-native start
```

### Run on Android

Connect an Android device or start an Android emulator.

```bash
npx react-native run-android
```

### Production APK

A release APK is generated using:

```bash
cd android
./gradlew assembleRelease
```

On Windows:

```powershell
cd android
.\gradlew assembleRelease
```

Generated APK:

```
android/app/build/outputs/apk/release/app-release.apk
```

The production APK connects to the deployed backend and does not require a local Node.js server.

## Testing

The application was tested for:

- User registration
- User login
- Task creation
- Task editing/details
- Task completion
- Task deletion
- Category filtering
- Status filtering
- Search
- Sorting
- Deadline and priority
- Logout and login persistence
- Backend API integration
- MongoDB data persistence

## Backend Repository

The backend source code is maintained separately:

https://github.com/kishanrabadiya2022/ModulusTodoServer

## Author

**Kishan Rabadiya**
React Native / Frontend Developer
