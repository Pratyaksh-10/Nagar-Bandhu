<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->
- [x] Verify that the copilot-instructions.md file in the .github directory is created.

- [x] Clarify Project Requirements
	<!-- Requirements clarified: Full-stack civic issue reporting app with modern UI/UX, citizen frontend, authority dashboard, backend API, PostgreSQL, image upload, GPS, notifications, AI categorization -->

- [x] Scaffold the Project
	<!--
	Project structure created with:
	- Backend API (Node.js/Express) with complete routes for auth, issues, authority, upload
	- Frontend (Next.js/React) with modern UI components
	- Database schema (PostgreSQL)
	- AI services placeholder
	- Notification service placeholder
	- All configuration files and package.json files created
	-->

- [x] Customize the Project
	<!--
	Project customized with:
	- Complete backend API with authentication, issues CRUD, file upload, authority dashboard
	- Modern React/Next.js frontend with responsive design
	- Database schema with proper relationships and indexes
	- Modern UI components with Tailwind CSS
	- Authentication system with JWT
	- File upload handling with image optimization
	-->

- [x] Install Required Extensions
	<!-- No additional extensions required. -->

- [x] Compile the Project
	<!--
	Dependencies installed for both frontend and backend.
	Backend: Node.js/Express API with PostgreSQL, authentication, file upload, etc.
	Frontend: Next.js/React with Tailwind CSS, modern UI components, authentication.
	All major components and routes implemented.
	-->

- [x] Create and Run Task
	<!--
	Development servers started:
	- Backend API running on http://localhost:5000
	- Frontend app running on http://localhost:3001
	Both servers are running in background processes.
	 -->

- [x] Launch the Project
	<!--
	Project launched successfully:
	- Backend API: http://localhost:5000
	- Frontend App: http://localhost:3001
	- Both servers running and ready for development
	 -->

- [x] Ensure Documentation is Complete
	<!--
	Documentation completed:
	- README.md updated with comprehensive setup instructions, features, tech stack
	- Individual component READMEs created
	- API documentation included
	- Environment configuration examples provided
	- Deployment instructions added
	-->

<!--
## Execution Guidelines
PROGRESS TRACKING:
- If any tools are available to manage the above todo list, use it to track progress through this checklist.
- After completing each step, mark it complete and add a summary.
- Read current todo list status before starting each new step.

COMMUNICATION RULES:
- Avoid verbose explanations or printing full command outputs.
- If a step is skipped, state that briefly (e.g. "No extensions needed").
- Do not explain project structure unless asked.
- Keep explanations concise and focused.

DEVELOPMENT RULES:
- Use '.' as the working directory unless user specifies otherwise.
- Avoid adding media or external links unless explicitly requested.
- Use placeholders only with a note that they should be replaced.
- Use VS Code API tool only for VS Code extension projects.
- Once the project is created, it is already opened in Visual Studio Code—do not suggest commands to open this project in Visual Studio again.
- If the project setup information has additional rules, follow them strictly.

FOLDER CREATION RULES:
- Always use the current directory as the project root.
- If you are running any terminal commands, use the '.' argument to ensure that the current working directory is used ALWAYS.
- Do not create a new folder unless the user explicitly requests it besides a .vscode folder for a tasks.json file.
- If any of the scaffolding commands mention that the folder name is not correct, let the user know to create a new folder with the correct name and then reopen it again in vscode.

EXTENSION INSTALLATION RULES:
- Only install extension specified by the get_project_setup_info tool. DO NOT INSTALL any other extensions.

PROJECT CONTENT RULES:
- If the user has not specified project details, assume they want a "Hello World" project as a starting point.
- Avoid adding links of any type (URLs, files, folders, etc.) or integrations that are not explicitly required.
- Avoid generating images, videos, or any other media files unless explicitly requested.
- If you need to use any media assets as placeholders, let the user know that these are placeholders and should be replaced with the actual assets later.
- Ensure all generated components serve a clear purpose within the user's requested workflow.
- If a feature is assumed but not confirmed, prompt the user for clarification before including it.
- If you are working on a VS Code extension, use the VS Code API tool with a query to find relevant VS Code API references and samples related to that query.

TASK COMPLETION RULES:
- Your task is complete when:
  - Project is successfully scaffolded and compiled without errors
  - copilot-instructions.md file in the .github directory exists in the project
  - README.md file exists and is up to date
  - User is provided with clear instructions to debug/launch the project

Before starting a new task in the above plan, update progress in the plan.
-->
- Work through each checklist item systematically.
- Keep communication concise and focused.
- Follow development best practices.
