// Import required modules
const http = require('http');          // Handles HTTP requests and responses
const fs = require('fs');              // Allows reading files
const querystring = require('querystring'); // Parses form data

// Create the server
const server = http.createServer((req, res) => {

    // Handle GET request for homepage
    if (req.method === 'GET' && req.url === '/') {

        // Read the HTML file and send it to the browser
        fs.readFile('protectaccess.html', (err, data) => {
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(data);
        });

    // Handle POST request when form is submitted
    } else if (req.method === 'POST' && req.url === '/protectaccess') {

        let body = '';

        // Collect incoming data chunks
        req.on('data', chunk => { 
            body += chunk.toString(); 
        });

        // When all data is received
        req.on('end', () => {

            // Parse form data into an object
            const formData = querystring.parse(body);
            const { name, pw, IDnumber } = formData;

            // Validation checks
            const nameValid = name.trim().length > 0 && !/^\d+$/.test(name); 
            // Name must not be empty and not only numbers

            const pwValid = /^(?=.*[a-zA-Z])(?=.*\d).{10,}$/.test(pw); 
            // Password must be at least 10 characters, include letters and numbers

            const idValid = /^(\d{3}[- ]?){3}\d{3}$/.test(IDnumber) && !IDnumber.includes('.');
            // ID must be groups of 3 digits (with optional spaces/dashes) and no dots

            let statusHeader, statusColor;

            // Check if all inputs are valid
            if (nameValid && pwValid && idValid) {
                statusHeader = "Successful";
                statusColor = "green";
            } else {
                statusHeader = "Access Denied Invalid Data";
                statusColor = "red";
            }

            // Mask the password with * for security
            const maskedPw = "*".repeat(pw.length); 

            // Remove spaces, dashes, and dots from ID
            const cleanID = IDnumber.replace(/[-. ]/g, ""); 

            // Combine results into one string
            const resultText = `${name}, ${maskedPw}, ${cleanID}`;

            // Read additional text from file
            fs.readFile('accessresults.txt', 'utf8', (err, fileContent) => {

                const additionalText = fileContent || "";

                // Send response back to browser
                res.writeHead(200, { 'Content-Type': 'text/html' });
                res.end(`
                    <h1 style="color: ${statusColor}">${statusHeader}</h1>
                    <p>${resultText}</p>
                    <p>${additionalText}</p>
                `);
            });
        });
    }
});

// Start server on port 3000
server.listen(3000, () => {
    console.log('Server running at http://localhost:3000');
});