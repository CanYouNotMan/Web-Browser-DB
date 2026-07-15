class Customer {
  constructor(dbName) {
    this.dbName = dbName;
    if (!window.indexedDB) {
      window.alert("Your browser doesn't support a stable version of IndexedDB. Such and such feature will not be available.");
    }
  }

  openDB = (callback) => {
    const request = indexedDB.open(this.dbName, 2);

    request.onerror = (event) => {
      console.log('Database error: ', event.target.error.message);
    };

    request.onupgradeneeded = (event) => {
      console.log('Setting up customers store...');
      const db = event.target.result;

      if (!db.objectStoreNames.contains('customers')) {
        const objectStore = db.createObjectStore('customers', { keyPath: 'userid' });
        objectStore.createIndex('name', 'name', { unique: false });
        objectStore.createIndex('email', 'email', { unique: true });
      }
    };

    request.onsuccess = (event) => {
      const db = event.target.result;
      callback(db);
    };
  }

  /**
   * Remove all rows from the database
   */
  removeAllRows = () => {
    this.openDB((db) => {
      console.log('Deleting all customers...');
      const txn = db.transaction('customers', 'readwrite');
      const objectStore = txn.objectStore('customers');
      const clearRequest = objectStore.clear();

      clearRequest.onsuccess = () => {
        console.log('All rows removed from object store!');
        document.getElementById('output').textContent = 'Database cleared.';
        db.close();
      };

      clearRequest.onerror = (event) => {
        console.log('removeAllRows - Database error: ', event.target.error.message);
        db.close();
      };
    });
  }

  /**
   * Populate the Customer database with an initial set of customer data
   */
  initialLoad = (customerData) => {
    this.openDB((db) => {
      console.log('Writing customer records...');
      const txn = db.transaction('customers', 'readwrite');
      const objectStore = txn.objectStore('customers');

      customerData.forEach((customer) => {
        objectStore.put(customer);
      });

      txn.oncomplete = () => {
        console.log('Database loaded successfully.');
        document.getElementById('output').textContent = 'Database initialized and loaded with sample data.';
        db.close();
      };

      txn.onerror = (event) => {
        console.log('initialLoad - Database error: ', event.target.error.message);
        db.close();
      };
    });
  }

  /**
   * Query all rows using a cursor
   * @param {Function} callback Function to handle the retrieved array of data
   */
  queryAllRows = (callback) => {
    this.openDB((db) => {
      const txn = db.transaction('customers', 'readonly');
      const objectStore = txn.objectStore('customers');
      const customers = [];
      const cursorRequest = objectStore.openCursor();

      cursorRequest.onsuccess = (event) => {
        const cursor = event.target.result;
        if (cursor) {
          customers.push(cursor.value);
          cursor.continue();
        } else {
          callback(customers);
          db.close();
        }
      };

      cursorRequest.onerror = (event) => {
        console.log('queryAllRows - Database error: ', event.target.error.message);
        db.close();
      };
    });
  }
}

// Web page event handlers
const DBNAME = 'customer_db';

/**
 * Clear all customer data from the database
 */
const clearDB = () => {
  console.log('Delete all rows from the Customers database');
  let customer = new Customer(DBNAME);
  customer.removeAllRows();
}

/**
 * Add customer data to the database
 */
const loadDB = () => {
  console.log('Load the Customers database');
  const customerData = [
    { userid: '444', name: 'Bill', email: 'bill@company.com' },
    { userid: '555', name: 'Donna', email: 'donna@home.org' }
  ];
  let customer = new Customer(DBNAME);
  customer.initialLoad(customerData);
}

/**
 * NEW HANDLER: Connects the "Query DB" button to the Customer class logic
 */
const queryDB = () => {
  console.log('Querying all rows from the Customers database');
  let customer = new Customer(DBNAME);
  
  customer.queryAllRows((data) => {
    console.log('Data retrieved:', data);
    const outputDiv = document.getElementById('output');
    
    if (data.length === 0) {
      outputDiv.textContent = "The database is empty. Click 'Load DB' first.";
    } else {
      outputDiv.textContent = JSON.stringify(data, null, 2);
    }
  });
}
