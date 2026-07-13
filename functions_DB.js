class Customer {
  constructor(dbName) {
    this.dbName = dbName;
    if (!window.indexedDB) {
      window.alert("Your browser doesn't support a stable version of IndexedDB. Such and such feature will not be available.");
    }
  }

  removeAllRows() {
    const request = indexedDB.open(this.dbName, 1);

    request.onerror = (event) => {
      console.log('removeAllRows - Database error: ', event.target.error.code, ' - ', event.target.error.message);
    };

    request.onsuccess = (event) => {
      console.log('Deleting all customers...');
      const db = event.target.result;
      const txn = db.transaction('customers', 'readwrite');

      txn.onerror = (event) => {
        console.log('removeAllRows - Txn error: ', event.target.error.code, ' - ', event.target.error.message);
      };

      txn.oncomplete = () => {
        console.log('All rows removed!');
      };

      const objectStore = txn.objectStore('customers');
      const getAllKeysRequest = objectStore.getAllKeys();

      getAllKeysRequest.onsuccess = () => {
        getAllKeysRequest.result.forEach((key) => {
          objectStore.delete(key);
        });
      };
    };
  }

  initialLoad(customerData) {
    const request = indexedDB.open(this.dbName, 1);

    request.onerror = (event) => {
      console.log('initialLoad - Database error: ', event.target.error.code, ' - ', event.target.error.message);
    };

    request.onupgradeneeded = (event) => {
      console.log('Populating customers...');
      const db = event.target.result;
      const objectStore = db.createObjectStore('customers', { keyPath: 'userid' });

      objectStore.onerror = (event) => {
        console.log('initialLoad - objectStore error: ', event.target.error.code, ' - ', event.target.error.message);
      };

      objectStore.createIndex('name', 'name', { unique: false });
      objectStore.createIndex('email', 'email', { unique: true });

      customerData.forEach((customer) => {
        objectStore.put(customer);
      });

      db.close();
    };
  }

  queryAllRows(callback) {
    const request = indexedDB.open(this.dbName, 1);

    request.onerror = (event) => {
      console.log('queryAllRows - Database error: ', event.target.error.code, ' - ', event.target.error.message);
    };

    request.onsuccess = (event) => {
      const db = event.target.result;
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
    };
  }
}

const DBNAME = 'customer_db';

const clearDB = () => {
  console.log('Delete all rows from the Customers database');
  const customer = new Customer(DBNAME);
  customer.removeAllRows();
};

const loadDB = () => {
  console.log('Load the Customers database');

  const customerData = [
    { userid: '444', name: 'Bill', email: 'bill@company.com' },
    { userid: '555', name: 'Donna', email: 'donna@home.org' }
  ];

  const customer = new Customer(DBNAME);
  customer.initialLoad(customerData);
};

const queryDB = () => {
  console.log('Querying all rows form the Customers database');
  const customer = new Customer(DBNAME);
  customer.queryAllRows((data) => {
    console.log('Data retrieved:', data);
    const outputDiv = document.getElementById('output');

    if (data.length === 0) {
      outputDiv.textContent = "The database is empty. Click 'Load DB' first.";
    } else {
      outputDiv.textContent = JSON.stringify(data, null, 2);
    }
  });
};
