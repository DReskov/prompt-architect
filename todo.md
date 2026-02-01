# Prompt Architect - TODO

## Core Features
- [x] Simple input form with fields for scene, outfit, lighting, accessories
- [x] One-click prompt generation button
- [x] Six-section prompt structure implementation
- [x] Copy-to-clipboard functionality with visual feedback
- [x] Mobile-first responsive design with large touch targets
- [x] Croatian/English input support with automatic English output
- [x] Prompt history/library to save and reuse prompts
- [x] Example prompts showcase

## Database Schema
- [x] Create prompts table for storing generated prompts
- [x] User association for prompt library

## Backend
- [x] LLM integration for prompt generation
- [x] tRPC procedures for prompt CRUD operations

## Frontend
- [x] Input form component
- [x] Generated prompt display component
- [x] Copy button with toast feedback
- [x] Prompt library page
- [x] Examples showcase page
- [x] Mobile-optimized navigation

## Styling
- [x] Dark/modern theme suitable for creative tool
- [x] Large touch-friendly buttons
- [x] Clean, functional interface


## New Requests - Notifications & SEO
- [x] Implement custom notifications in the application
- [x] Fix SEO: Improve page title (30-60 characters)
- [x] Fix SEO: Add meta description (50-160 characters)
- [x] Fix SEO: Add H2 headings on home page
- [x] Fix SEO: Add keywords and keyword-rich content
- [x] Test SEO improvements


## New Features - v1.2
- [x] Add Pose Selection (Standing, Sitting, Lying, etc.)
- [x] Add Image Upload functionality
- [x] Implement image analysis with LLM to extract details
- [x] Generate prompt from uploaded image
- [x] Add Trending Prompts section on home page
- [x] Create Prompt Templates (Fashion, Travel, Business, Lifestyle)
- [x] Implement Share Prompt functionality with URL
- [x] Add social media share buttons
- [x] Store trending data in database
- [x] Create trending prompts analytics


## v1.3 - Advanced Features
- [x] Prompt History with versioning
- [x] AI-powered Prompt Refinement ("Make it Better")
- [x] Character Reference Upload with automatic Identity Preservation
- [x] Batch Prompt Generation (multiple scenes at once)
- [x] Export functionality (PDF, JSON, CSV)
- [x] Collaboration/Team Mode
- [x] Prompt Quality Score analysis
- [x] Gemini API Integration for image preview


## v1.4 - Godzilla Edition
### Seed Data
- [x] Create seed script for default Poses (Standing, Sitting, Lying, Walking, Running, Leaning, Crouching, Dancing)
- [x] Create seed script for default Templates (Fashion, Travel, Business, Lifestyle)
- [x] Run seed scripts on application startup or via admin

### Make it Better (AI Refinement)
- [x] Add "Make it Better" button to generated prompt section
- [x] Create LLM prompt for improving existing prompts
- [x] Implement refinement tRPC procedure
- [x] Show loading state during refinement
- [x] Save refined version to prompt history

### Direct Gemini Integration
- [x] Add "Generate Image" button after prompt generation
- [x] Create image generation tRPC procedure using Gemini API
- [x] Display generated image in UI
- [x] Add download button for generated image
- [x] Handle loading and error states
