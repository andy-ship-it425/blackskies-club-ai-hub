# Blackskies AI Hub

A shared library for the AI tools a student investment club builds for research. This page explains how to run it on your own computer. The tools in the library are sample data.

## What you need
- [Node.js](https://nodejs.org) version 20 or later (download the LTS installer)

## Run it

1. Download the code. On this page, click the green **Code** button, then **Download ZIP**, and unzip it. (With Git installed, you can instead copy the address shown under **Code** and run `git clone` with it.)

2. Open a terminal in the project folder:

   ```bash
   cd blackskies-club-ai-hub
   ```

3. Install the packages (once, takes a minute or two):

   ```bash
   npm install
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

5. Open http://localhost:3000 in your browser.

## Demo Mode and live AI

Without an API key the app runs in **Demo Mode**. Everything works, but the three AI features (tool profiles, overlap explanations and workflow plans) are produced by built-in rules and are labeled as simulated.

To turn on live AI you need your own Claude API key. No key is included in this repository.

1. Create a key in the [Claude Console](https://platform.claude.com/). API usage is paid; each request costs a few cents.
2. In the project folder, copy the settings template:

   ```bash
   cp .env.example .env.local
   ```

3. Open `.env.local` in a text editor and paste your key after `ANTHROPIC_API_KEY=`, with no spaces or quotes.
4. Stop the app and run `npm run dev` again. The sidebar now shows **Live AI**.
   

## If something goes wrong

- **`command not found: node` or `npm`:** Node.js is not installed, or the terminal was open during installation. Install it, then close and reopen the terminal.
- **The sidebar still says Demo Mode:** the file must be named exactly `.env.local`, and the app must be restarted after saving it.
- **"The API key was rejected":** the key was pasted with a space, a quote mark or a missing character.
- **Port 3000 is in use:** the terminal prints a different address, such as http://localhost:3001. Open that one.

## More detail

How it is built, and a walkthrough of the three demos, are in the [technical notes](docs/technical-notes.md).
