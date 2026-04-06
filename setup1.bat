@echo off

:: ============ BACKEND FILES ============

echo Creating backend files...

:: package.json
(
echo {
echo   "name": "hidden-word-duel-backend",
echo   "version": "1.0.0",
echo   "scripts": {
echo     "start:dev": "ts-node-dev src/main.ts",
echo     "build": "tsc",
echo     "start": "node dist/main.js"
echo   },
echo   "dependencies": {
echo     "@nestjs/common": "^10.0.0",
echo     "@nestjs/core": "^10.0.0",
echo     "@nestjs/platform-socket.io": "^10.0.0",
echo     "@nestjs/websockets": "^10.0.0",
echo     "@nestjs/typeorm": "^10.0.0",
echo     "@nestjs/config": "^3.0.0",
echo     "@nestjs/platform-express": "^10.0.0",
echo     "typeorm": "^0.3.17",
echo     "pg": "^8.11.0",
echo     "reflect-metadata": "^0.1.13",
echo     "rxjs": "^7.8.1",
echo     "uuid": "^9.0.0",
echo     "socket.io": "^4.7.2"
echo   },
echo   "devDependencies": {
echo     "@nestjs/cli": "^10.0.0",
echo     "@types/node": "^20.0.0",
echo     "@types/uuid": "^9.0.0",
echo     "ts-node-dev": "^2.0.0",
echo     "typescript": "^5.0.0"
echo   }
echo }
) > backend\package.json

:: tsconfig.json
(
echo {
echo   "compilerOptions": {
echo     "module": "commonjs",
echo     "declaration": true,
echo     "removeComments": true,
echo     "emitDecoratorMetadata": true,
echo     "experimentalDecorators": true,
echo     "allowSyntheticDefaultImports": true,
echo     "target": "ES2021",
echo     "sourceMap": true,
echo     "outDir": "./dist",
echo     "baseUrl": "./",
echo     "incremental": true,
echo     "skipLibCheck": true
echo   }
echo }
) > backend\tsconfig.json

:: nest-cli.json
(
echo {
echo   "collection": "@nestjs/schematics",
echo   "sourceRoot": "src"
echo }
) > backend\nest-cli.json

:: .env
(
echo DB_HOST=localhost
echo DB_PORT=5432
echo DB_USER=postgres
echo DB_PASS=postgres
echo DB_NAME=hiddenword
) > backend\.env

echo Backend config files created!

:: ============ FRONTEND FILES ============

echo Creating frontend files...

:: frontend package.json
(
echo {
echo   "name": "hidden-word-duel-frontend",
echo   "version": "1.0.0",
echo   "scripts": {
echo     "dev": "next dev -p 3000",
echo     "build": "next build",
echo     "start": "next start"
echo   },
echo   "dependencies": {
echo     "next": "14.0.0",
echo     "react": "^18.0.0",
echo     "react-dom": "^18.0.0",
echo     "socket.io-client": "^4.7.2"
echo   },
echo   "devDependencies": {
echo     "@types/node": "^20.0.0",
echo     "@types/react": "^18.0.0",
echo     "autoprefixer": "^10.4.16",
echo     "postcss": "^8.4.31",
echo     "tailwindcss": "^3.3.5",
echo     "typescript": "^5.0.0"
echo   }
echo }
) > frontend\package.json

:: tailwind config
(
echo /** @type {import('tailwindcss').Config} */
echo module.exports = {
echo   content: ['./src/**/*.{js,ts,jsx,tsx}'],
echo   theme: { extend: {} },
echo   plugins: [],
echo };
) > frontend\tailwind.config.js

:: postcss config
(
echo module.exports = { plugins: { tailwindcss: {}, autoprefixer: {} } };
) > frontend\postcss.config.js

:: next config
(
echo /** @type {import('next').NextConfig} */
echo const nextConfig = {};
echo module.exports = nextConfig;
) > frontend\next.config.js

:: tsconfig
(
echo {
echo   "compilerOptions": {
echo     "target": "es5",
echo     "lib": ["dom", "dom.iterable", "esnext"],
echo     "allowJs": true,
echo     "skipLibCheck": true,
echo     "strict": true,
echo     "noEmit": true,
echo     "esModuleInterop": true,
echo     "module": "esnext",
echo     "moduleResolution": "bundler",
echo     "resolveJsonModule": true,
echo     "isolatedModules": true,
echo     "jsx": "preserve",
echo     "incremental": true,
echo     "plugins": [{ "name": "next" }],
echo     "paths": { "@/*": ["./src/*"] }
echo   },
echo   "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
echo   "exclude": ["node_modules"]
echo }
) > frontend\tsconfig.json

:: globals.css
(
echo @tailwind base;
echo @tailwind components;
echo @tailwind utilities;
echo body { background: #0f172a; color: white; }
) > frontend\src\app\globals.css

:: ============ DOCKER FILES ============

echo Creating Docker files...

(
echo version: '3.8'
echo services:
echo   postgres:
echo     image: postgres:15
echo     environment:
echo       POSTGRES_USER: postgres
echo       POSTGRES_PASSWORD: postgres
echo       POSTGRES_DB: hiddenword
echo     ports:
echo       - "5432:5432"
echo     volumes:
echo       - pgdata:/var/lib/postgresql/data
echo.
echo   backend:
echo     build: ./backend
echo     ports:
echo       - "3001:3001"
echo     environment:
echo       DB_HOST: postgres
echo       DB_PORT: 5432
echo       DB_USER: postgres
echo       DB_PASS: postgres
echo       DB_NAME: hiddenword
echo     depends_on:
echo       - postgres
echo.
echo   frontend:
echo     build: ./frontend
echo     ports:
echo       - "3000:3000"
echo     depends_on:
echo       - backend
echo.
echo volumes:
echo   pgdata:
) > docker-compose.yml

echo.
echo ✓ ALL CONFIG FILES CREATED!
echo.
echo Next step: Run setup2.bat to create the source code files
