# AI search text documents api

Text search document using AI embeddings and Elasticsearch through a simple REST API.

![swagger.jpg](swagger.jpg)

## Store:
```
POST http://localhost:3000/store
```
```json
{
    "id":"doc1",
    "title":"How to tie your shoes",
    "text":"To tie your shoes, first make a knot with the laces. Then create two loops and tie them together in a bow."
}
```

## Find similar:
```
POST http://localhost:3000/find-similar
```
```json
{
    "text":"How do i make sure my shoes do not fall off?"
}
```
response:
```json
[
    {
        "id": "doc1",
        "title": "How to tie your shoes"
    }
]
```

## Delete one doc:
```
DELETE http://localhost:3000/delete/doc1
```

# Purge all docs:
```
DELETE http://localhost:3000/purge
```
