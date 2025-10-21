const GOOGLE_SHEET_URL_REGEX = /https:\/\/docs\.google\.com\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/;

export const isGoogleSheetUrl = (url: string): boolean => {
    return GOOGLE_SHEET_URL_REGEX.test(url);
};

export const fetchGoogleSheetData = async (url: string): Promise<string> => {
    const match = url.match(GOOGLE_SHEET_URL_REGEX);
    if (!match || !match[1]) {
        throw new Error("Invalid Google Sheet URL format.");
    }
    const sheetId = match[1];
    
    // Extract gid if present
    let gid = '0'; // Default to first sheet
    const gidMatch = url.match(/gid=(\d+)/);
    if (gidMatch && gidMatch[1]) {
        gid = gidMatch[1];
    }
    
    const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`;

    try {
        // Using a CORS proxy for development environments might be necessary if direct fetch is blocked.
        // For production, this should ideally be handled server-side.
        // const proxyUrl = 'https://cors-anywhere.herokuapp.com/'; 
        // const response = await fetch(proxyUrl + exportUrl);
        
        const response = await fetch(exportUrl);
        if (!response.ok) {
            throw new Error(`Failed to fetch sheet data. Status: ${response.status}`);
        }
        const data = await response.text();
        if (!data) {
           throw new Error("Fetched data is empty. The Google Sheet might be empty or inaccessible.");
        }
        return data;
    } catch (error) {
        console.error("Error fetching Google Sheet data:", error);
        throw new Error("Could not retrieve data from Google Sheet. Please ensure the link is correct and the sheet is public ('Anyone with the link can view').");
    }
};
