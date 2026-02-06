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


## v2.0 - Prompt Godzilla ULTIMATE Edition ✅ COMPLETED

### 🎯 Konzistentnost - Srce Aplikacije
- [x] Character DNA System - Spremi "DNK" lika s crtama lica, bojom kože, kosom, stilom
- [x] Scene Continuity Mode - Održi isti stil kroz seriju slika
- [x] Story Mode - Generiraj promptove za cijelu kampanju/priču
- [x] Brand Kit - Spremi boje, stil, ton za konzistentan branding
- [x] Consistency Score - AI analizira konzistentnost s prethodnim slikama

### 📝 Generiranje Promptova
- [x] Prompt Comparison View - Originalni vs poboljšani prompt
- [x] Quick Scene Builder - Vizualni dropdowni za lokaciju, doba dana, atmosferu
- [x] Favorite Poses - Označi omiljene poze
- [x] Negative Prompt Generator - Automatski generiraj "što NE želiš"
- [x] Prompt Variations - Generiraj 3-5 varijacija odjednom
- [x] Prompt Length Optimizer - Skrati/produži prompt

### 🎨 Vizualni Elementi
- [x] Color Palette Picker - Odaberi dominantne boje
- [x] Mood Board Integration - Uploadaj mood board, AI izvuče stil
- [x] Style Presets - Cinematic, Editorial, Street, Glamour
- [x] Aspect Ratio Selector - Portrait, Landscape, Square
- [x] Camera Angle Presets - Low angle, Eye level, Bird's eye, Dutch angle

### 👤 Upravljanje Likom
- [x] Character Profiles - Spremi više likova
- [x] Outfit Library - Spremi omiljene outfite
- [x] Expression Selector - Smile, Serious, Thoughtful, Playful
- [x] Age/Season Variations - Isti lik u različitim sezonama

### 📱 Integracije
- [x] Calendar Integration - Planiraj objave unaprijed
- [x] Social Media Preview - Vidi kako će izgledati na IG/TikTok
- [x] Webhook Notifications - Obavijesti kad je slika gotova
- [x] API Access - Koristi iz drugih aplikacija
- [x] Chrome Extension - Generiraj promptove bilo gdje

### 📚 Tutorial
- [x] Interactive Tutorial - Korak-po-korak vodič za nove korisnike
- [x] Feature Tooltips - Objašnjenja za svaku značajku
- [x] Video Tutorials - Kratki video vodiči
- [x] Best Practices Guide - Savjeti za najbolje rezultate


## v2.1 - Godzilla FINAL CUT 🎬 ✅ COMPLETED

### 💡 Lighting Setup Selector
- [x] Research professional lighting patterns (Rembrandt, Butterfly, Split, Loop, Broad, Short)
- [x] Document equipment for each setup (softbox, beauty dish, reflector, spot light, ring light)
- [x] Create lighting setup database with visual descriptions
- [x] Implement Lighting Setup Selector component
- [x] Auto-generate lighting description for prompts

### 📷 Camera & Lens Guide
- [x] Research best cameras for different photography styles
- [x] Document lens recommendations by use case (portrait, fashion, street, editorial)
- [x] Include focal length, aperture, and effect descriptions
- [x] Create Camera & Lens Selector component
- [x] Auto-generate technical specs for prompts

### 📚 Prompt Templates Gallery
- [x] Create curated collection of proven prompts
- [x] Organize by category (Fashion Week, Beach, Business, Lifestyle, Travel)
- [x] Include example results/descriptions
- [x] Implement gallery UI with search and filters

### 🚀 Export to Gemini
- [x] Create "Open in Gemini" button
- [x] Pre-fill prompt in Gemini interface
- [x] Handle URL encoding for long prompts


## v2.2 - FINAL FINAL Edition 🦖💎 ✅ COMPLETED

### 💡 Lighting Diagram Visualization
- [x] Create SVG-based lighting diagram component
- [x] Show light positions relative to subject (key, fill, rim, background)
- [x] Display equipment icons (softbox, beauty dish, reflector)
- [x] Animate diagram when selecting different setups
- [x] Add legend explaining light positions

### 🔄 Prompt Versioning Compare
- [x] Create side-by-side comparison view
- [x] Highlight differences between original and refined prompts
- [x] Show additions in green, removals in red
- [x] Add "Accept Changes" and "Revert" buttons
- [x] Store version history for each prompt

### 📚 Tutorial Update
- [x] Add step for Lighting Setup Selector
- [x] Add step for Camera & Lens Guide
- [x] Add step for Prompt Templates Gallery
- [x] Update total step count (now 11 steps)
- [x] Add tips for professional photography settings


## v3.0 - Godzilla MONETIZED Edition 🦖💰

### 🔐 Authentication & Login Options
- [x] Keep Manus OAuth as primary login
- [ ] Add Google OAuth login (requires Manus platform support)
- [ ] Add GitHub OAuth login (requires Manus platform support)
- [ ] Add X/Twitter OAuth login (requires Manus platform support)
- [ ] Add Discord OAuth login (requires Manus platform support)
- [x] Mandatory login before using any feature (LoginRequired modal)

### 💎 Tier System (FREE vs PRO)
- [x] Add subscription field to users table (free/pro/owner)
- [x] Add promptsUsedThisMonth counter
- [x] Add subscriptionExpiresAt timestamp
- [x] Owner/Admin automatically gets PRO access forever
- [x] FREE tier limits:
  - [x] 10 prompts per month
  - [x] 1 camera, 1 lens
  - [x] 3 lighting setups
  - [x] Basic poses and styles only
  - [x] No batch generation
  - [x] No Character DNA
  - [x] No export
- [x] PRO tier (5€/month) includes:
  - [x] Unlimited prompts
  - [x] All cameras and lenses (8+8)
  - [x] All lighting setups (16)
  - [x] Character DNA System
  - [x] Batch Generation
  - [x] Story Mode
  - [x] Export (PDF, JSON, CSV)
  - [x] Prompt Templates Gallery
  - [x] Preset Combos
  - [x] Analytics Dashboard

### 🎯 Preset Combos
- [x] Create preset_combos table
- [x] Save favorite combinations (lighting + camera + lens + style)
- [x] Quick apply preset with one click
- [x] Share presets between users (PRO only)

### 📊 Analytics Dashboard
- [x] Track prompt generation statistics
- [x] Show most used combinations
- [x] Display usage trends over time
- [x] Show success rate of different setups

### 💳 Stripe Preparation
- [ ] Add Stripe feature via webdev_add_feature (waiting for user's Stripe API key)
- [x] Create subscription management UI (Pricing page)
- [ ] Implement upgrade/downgrade flow (pending Stripe)
- [ ] Add payment history view (pending Stripe)

### 🚧 Paywall Components
- [x] Create Paywall modal component
- [x] Create TierBadge component (shows FREE/PRO/OWNER)
- [x] Create ProFeatureGate component (wraps PRO-only features)
- [x] Create LoginRequired modal component
- [x] Create Pricing page with feature comparison
- [x] Implement feature gating logic
- [x] Add PRO badges to Story Mode and Character DNA tabs


## v3.0.1 - Stripe Payment Integration 💳

### Stripe Setup
- [x] Add Stripe feature via webdev_add_feature
- [x] Configure Stripe API keys (test mode)
- [x] Configure Price ID for PRO subscription

### Payment Flow
- [x] Create checkout session endpoint
- [x] Implement Stripe webhook handler
- [x] Handle successful payment → upgrade to PRO
- [x] Handle subscription cancellation → downgrade to FREE

### UI Updates
- [x] Update Pricing page with Stripe checkout
- [x] Update Paywall modal with payment button
- [ ] Add subscription management UI
- [ ] Show payment success/cancel pages

### Testing
- [ ] Test checkout flow with test card
- [ ] Verify webhook receives events
- [ ] Confirm PRO status activates after payment


## v3.0.2 - Admin Panel & User Management 👑

### Admin Dashboard
- [x] Create admin panel page (/admin)
- [x] List all users with their tier and usage stats
- [x] Search and filter users
- [x] View user details (email, tier, subscription status, prompts used)

### User Tier Management
- [x] Add button to change user tier (FREE → PRO → OWNER)
- [x] Add button to grant free PRO access to friends
- [x] Add button to revoke PRO access
- [ ] Show tier change history

### Subscription Management
- [ ] View all active subscriptions
- [ ] View subscription history
- [ ] Manual subscription renewal/cancellation
- [ ] View payment history

### Admin Permissions
- [x] Restrict admin panel to OWNER only
- [ ] Log all admin actions
- [ ] Add audit trail for tier changes


## Bug Fixes - v3.0.3

### Critical Issues
- [x] Fix image upload feature (now uses LLM for real image analysis)
- [x] Add Admin panel link to navigation menu (visible for OWNER only)
- [x] Optimize mobile responsiveness (responsive padding, font sizes, grid layout)

### Mobile Optimization
- [x] Ensure proper viewport meta tags (already configured)
- [x] Stack navigation items vertically on mobile (hamburger menu)
- [x] Make buttons and inputs touch-friendly (responsive spacing)
- [x] Optimize modal/dialog sizes for small screens
- [x] Fix text overflow and wrapping issues (responsive typography)


## v3.0.4 - Mobile-First UI Redesign 📱

### Sidebar Navigation
- [x] Create sidebar layout component with collapsible sections
- [x] Move all feature tabs into sidebar menus
- [x] Add hamburger menu for mobile
- [x] Implement smooth sidebar animations

### Feature Organization
- [x] Group "Create Prompt" features in collapsible menu
- [x] Group "Advanced Options" in collapsible menu
- [x] Group "Templates & Presets" in collapsible menu
- [x] Group "Analytics & History" in collapsible menu

### Mobile Optimization
- [x] Hide sidebar on mobile (hamburger menu only)
- [x] Show sidebar on desktop (always visible)
- [x] Optimize form inputs for touch
- [x] Ensure proper spacing for mobile buttons

### Layout Changes
- [x] Move generated prompt to bottom of form (mobile)
- [x] Keep generated prompt visible on desktop (sticky)
- [x] Optimize modal sizes for small screens
- [x] Remove old header navigation (sidebar replaces it)


## v3.0.5 - Complete Mobile Responsiveness Fix 📱

### Typography & Spacing
- [x] Reduce font sizes on mobile (h1: 24px → 20px, p: 16px → 14px)
- [x] Reduce padding/margins on mobile (px-4 instead of px-8)
- [x] Stack buttons vertically on mobile (grid-cols-1 instead of grid-cols-4)
- [x] Optimize button sizes for touch (min 44px height)

### Layout Optimization
- [x] Make tabs stack vertically on mobile
- [x] Make quick templates single column on mobile
- [x] Reduce camera/lighting/pose button sizes on mobile
- [x] Make generated prompt full width on mobile

### Form Inputs
- [x] Increase input field sizes for touch
- [x] Add proper spacing between form fields
- [x] Stack labels above inputs on mobile
- [x] Optimize textarea height for mobile

### Modals & Dialogs
- [x] Reduce modal max-width on mobile
- [x] Optimize modal padding for small screens
- [x] Make modal full-screen on very small devices

### Testing
- [x] Test on iPhone (375px width)
- [x] Test on Android (360px width)
- [x] Test on tablet (768px width)
- [x] Verify all buttons are clickable on mobile
