## About
The tree interface is a commonly employed widget in Radar. It is used to explore the "repository" of records. It is also used to explore the "ontology" of concepts.

## UI
Currently, tree is rendered using one of two different kinds of UI. In future more different kinds may be explored and designed to suit the needs. The two kinds currently in use are:

### List Tree
The repository view (and the main ontology view) render tree as a list view where each node with children can be "opened" to show the children as a list.

### Compact Miller Column
The list tree renders the list of children with an indentation. AS the depth increases, the width of this widget increases. This can be unfavorable on small screen devices and for components rendered in small width containers. For such cases, it is more appropriate to show the children as a miller column. A full blown miller columns is really appropriate for a shallow tree. Most trees in Radar are not shallow. So instead of showing panels for each level, only the current level is shown in the compact version along with an interface to traverse up to parent level. 

### Repository
The "Repository View" allows the user to explore the repository of records. In addition to tools for creating, deleting and organizing folders and record sets, the repository view contains a tree widget to explore the repository.

#### Folder
The repository can be considered as a tree like data structure. Each element in this tree is called a "Repo Node". Each node has a "type" property and other properties depending on the value of the "type".
The root node has the type "folder" and other propeties as follows:

```json
{
  "id": "root",
  "name": "Repository",
  "type": "folder",
  "children": [
    {
      "id": "sgrst52",
      "name": "OEM warranty claims",
      "description": "Collection of records of type 52",
      "type": "recordSet",
      "recordCount": 23224,
      "query": {...}
    },
    {
      "id": "user123folder1",
      "name": "Brake Repairs",
      "description": "Folder for records related to brake repairs",
      "type": "folder",
      "children": [
        {
          "id": "user123rs2",
          "name": "Brake repairs from OEM 52 claims",
          "description": "Records of type 52 that mention brake repairs",
          "type": "recordSet",
          "count": 3425,
          "query": {...}
        }
      ]
    }
  ]
}
```

The type of each of its "children" is either "recordSet" or "folder". A folder is identified by an id, has a name and description and 0 or more children. Each child of a folder can be either a record set or a folder.

#### Record Set
Nodes of type "recordSet" represent record sets. Each record set is identified by an id, has a name and description, a "query" that each record in this set matches, "recordCount" that shows how many records there are in this set and other properties such as "creationTime", "recordTypes", etc. If a record set has 1 or more records, the tree widget allows the user to explore the "cluster" information. If a record set has 0 records, it must be shown as a leaf node. A leaf node is one that does not have any children nodes.

#### Cluster Node
Record sets with 1 or more records have children that represent the cluster/aagregate information. There can be different types of cluster nodes. Currently, there is only one type: "concept". Cluster nodes of type "concept" correspond to concepts in ontology that got assigned to the record. Properties of concept type cluster nodes are borrowed from the properties of the corresponding concept in addition to the record count. Cluster nodes corresponding to leaf concepts are leaf nodes. Cluster nodes corresponding to domain level concepts are almost always non-leaf nodes as domain concepts are only assigned if at least one of the child concepts is assigned. Cluster nodes corresponding to non leaf concepts may or may not be leaf nodes depending on whether the children concepts are assigned to any of the records in the set. In such cases, the node may be shown to be tentatively non-leaf. When the request for children returns an empty list, the node may be re-rendered as a leaf node.


### Ontology
Radar allows the user to browse and explore the ontology used. While the repository view is typically accompanied by an "Ontology View" that allows the user to explore the full ontology, other components like charts or search clauses can show ontology trees with a subtree of ontology that is appropriate to that component. For example, a new chart creator may only show the ontology tree upto domain levels and exclude the non domain concepts. Or a chart showing distribution of production dates may only show the sub tree under "Production Dates" concept. Concepts have following properties:

```json
{
  "id": "2301",
  "name": "Production Date",
  "isDomain": true,
  "children": [
    {
      "id": "23011",
      "name": "Production Date: 2023-01",
      "isLeaf": true
    }
  ]
}
```

"id" is a unique identifier and "name" identifies the concept. "isDomain" (by default false) if set to true indicates that the concept is a domain level concept. Domain level concepts can be thought of as grouping concepts. "isLeaf" (by default false) if set to true indicates that this concept does not have any more children.

## API
The tree widget should be initialized with the root node and a callback to fetch children nodes. The callback typically involves making a server request. The URL for the requests described in the API documentation below is relative to the base URL defined in "appConfig".

### Ontology API
For ontology tree, the root node is obtained by making a request to 

```http
GET ontology/concepts/root?showdescendants=true
Accept: application/json
```

To fetch the children of a concept with id "320", make a request to

```http
GET ontology/concepts/320?showdescendants=true
Accept: application/json
```

### Repository API
For Repository tree, the root node is constructed. The root node is always a folder type node with record sets as children. To fetch the record sets information, make a request to 

```http
GET repo/clientdata
Accept: application/json
```

The response contains a "recordSets" property which is the list of all record sets in the repository the user has access to. The response also contains a "tag". To improve performance, it is recommended that the client store the response in local storage. Use the tag to request for client data as follows:

```http
GET repo/clientdata?tag=3qlq3iuvjva6poi4210jlqxgm
Accept: application/json
```

to allow the server to avoid performing expensive operations if the information has not changed. After retrieving the record sets information, construct a root repository node and render the repository tree. The children for recordSet type nodes and for each of these cluster nodes can be obtained by making a request as follows:

```http
POST repo/recordsets/sgrsrt30/distributions?lookahead=true&type=count&bucketdomain={conceptId}
Accept: application/json
Content-Type: application/json

{
  "id": "record_set_id",
  "name": "record set name",
  "query": {...}
}
```

The payload for the POST request is the record set for which the cluster information is sought. A record set is identified by "id" and "query" properties.

If the cluster data is being requested for record set, the value of "bucketdomain" URL parameter is the root concept id (typically 2147483647). If the cluster data is being requested for a cluster node, the value of "bucketdomain" URL parameter is the id of the concept corresponding to the cluster node.

The response is a list of objects with "key" and "value" properties. The value represents the record count. The "key" represents the concept corresponding to the child cluster node.
