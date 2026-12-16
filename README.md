# Sigrid Plugin

I remade the Plugin on my own to better the understanding of the code and the structure. 
The frontend is copied from the original team project, and the concept builders were also taken over and then adjusted. 

### Executing program

## How to run the program

1. Install the dependencies in both folders:

   ```bash
   cd frontend
   npm install

   cd ../sigrid-plugin
   npm install
   ```

2. Create a `.env.local` file with your Sigrid token:

   ```bash
   SIGRID_TOKEN="{your token}"
   ```

3. Start the program from the `frontend` folder:

   ```bash
   npm run dev
   ```
4. Open the frontend in the browser:
   ```http://localhost:8000```

## Flow of the data 
  <img width="7020" height="1022" alt="diagram showing the dataflow" src="https://github.com/user-attachments/assets/56917eca-abe3-47de-9d9a-1402f20777fb" />

## File structure
```text
/
├── frontend/                  Next.js website (port 8000)
│  
└── sigrid-plugin/             the Sigrid connector for Lectura
    ├── src/
    │   ├── index.ts           the adapter: manifest + run
    │   ├── manifest.ts        what the plugin says about itself
    │   ├── config.ts          the settings the user fills in (zod schema)
    │   ├── urlBuilder.ts      builds one Sigrid API url per data type
    │   ├── run/               the steps of one run
    │   ├── normalise.ts       sends each response to its own cleaner
    │   ├── normalise/         one cleaner per data type
    │   ├── concept-builders/  turns clean data into concepts
    │   └── types/             contract types from the handout and our own
```
## Authors

Caroline Mella
