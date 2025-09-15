import express from "express";
import bodyParser from "body-parser";

const app = express();
const port = 3000;
var blogPosts = [];
var editIndex = 0;
var deleteIndex = 0;

app.use(express.static("public"));

app.use(bodyParser.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.render("index.ejs");
});

app.post("/submit", (req, res) => {
    const blogPost = {
        authorName: req.body["authorName"],
        postTitle: req.body["postTitle"],
        postText: req.body["postText"],
        postDate: new Date().toJSON().slice(0, 10)
    };
    blogPosts.push(blogPost);
    res.render("index.ejs", {blogPostList: blogPosts});
});

app.post("/edit", (req, res) => {
    editIndex = req.body["edit"];
    res.render("edit.ejs", {postToEdit: blogPosts[editIndex]});
});

app.post("/delete", (req, res) => {
    deleteIndex = req.body["delete"];
    blogPosts.splice(deleteIndex, 1);
    res.render("index.ejs", {blogPostList: blogPosts});
});

app.post("/submitEdit", (req, res) => {
    const newBlogPost = {
        authorName: req.body["newAuthorName"],
        postTitle: req.body["newPostTitle"],
        postText: req.body["newPostText"],
        postDate: new Date().toJSON().slice(0, 10)
    };
    blogPosts[editIndex] = newBlogPost;
    res.render("index.ejs", {blogPostList: blogPosts});
});

app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});
