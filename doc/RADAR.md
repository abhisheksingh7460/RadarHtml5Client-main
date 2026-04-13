## About
RADAR is a tool used to anaylyse "records". Each record can be considered as a document containing several key-value pairs. Here is an example record:

```json
{
  "id": "234er243r24",
  "type": "52",
  "repair_date": "2024-10-12",
  "mileage": 4342,
  "vin": "2G323ASDW3343244",
  "concern": "Customer states that there is a sqeuaking noise coming from front left side of the vehicle when making sharp turns"
}
```

Records may contain different sets of keys in different sources. RADAR maps and converts these varying formats into one format containing a fixed set of keys as defined in "record schema".

After conversion to standard format, each record is "coded" and assigned "concepts". Radar works off of a collection of concepts called "ontology" that represents the car logically. Concepts capture information that is not structured, like the verbose "concern" in the above example record and assign corresponding structured information. This allows the program to perform statistical analysis easily.

A "record set" is a collection of records and is defined by a "query" that every record in this set matches.

Radar allows users to read records, see the coded information and visualize distributions of concepts and values.  For example, a chart plotting the distribution of record count across repair dates can be useful to determine seasonal effects. 

A record set's "cluster" data shows the aggregated count of records across concepts and values or value ranges. For example, a record set may be seen to contain 14 records from geographic location "Michigan", 10 records with repair date in 2023 and 4 records with repair date in 2024, etc. 
