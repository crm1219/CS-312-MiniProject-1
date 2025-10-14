import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;
var blogPosts = [];
var editID = 0;
var deleteID = 0;
var currentUserID = 0;

const database = new pg.Client({
    user: "postgres",
    host: "localhost",
    database: "BlogDB",
    password: "340167",
    port: 5432,
});
database.connect();

app.use(express.static("public"));
app.use(bodyParser.urlencoded({ extended: true }));

// General endpoint for accessing website
app.get("/", (req, res) => {
    res.render("signin.ejs");
});

// Endpoint for redirecting from sign-in to sign-up page
app.get("/signup", (req, res) => {
    res.render("signup.ejs");
});

// Endpoint for creating new user account
app.post("/signin", async (req,res) => {
    var id_taken = false;
    // get new user data
    const user = {
        userID: req.body["userId"],
        password: req.body["password"],
        name: req.body["name"],
    };
    // pull up existing user ids and check if new id is taken
    const ids = await database.query("SELECT user_id FROM users");
    ids.rows.forEach((id) => {
        if (user.userID == id.user_id) {
            id_taken = true;
        }
    });
    // if id is taken, print message alerting user
    if (id_taken)
    {
        const errorMessage = "That user ID is taken. Please try again with a different ID.";
        res.render("signup.ejs", {errorMessage: errorMessage});
    }
    // otherwise, insert info into users table and redirect to signin page
    else {
        await database.query("INSERT INTO users (user_id, password, name) VALUES ($1, $2, $3)", [user.userID, user.password, user.name]);
        res.render("signin.ejs");
    }
});

// Endpoint for signing into the home page
app.post("/home", async (req,res) => {
    const userID = req.body["userId"];
    const password = req.body["password"];
    // If user id and password are found in the database, redirect to home page
    try { 
        const id = await database.query("SELECT user_id FROM users WHERE user_id = $1 AND password = $2", [userID, password]);
        currentUserID = id.rows[0].user_id;
        // get list of blog posts from database and pass to be displayed on client-side
        blogPosts = [];
        const blogInfo = await database.query("SELECT * FROM blogs");
        blogInfo.rows.forEach((blog) => {
            const blogPost = {
                authorName: blog.creator_name,
                postTitle: blog.title,
                postText: blog.body,
                postDate: blog.date_created,
                postID: blog.blog_id
            };
            blogPosts.push(blogPost);
        });
        res.render("home.ejs", {blogPostList: blogPosts});
    }
    // otherwise, let user know either id or password are wrong or they need to make a new account
    catch (error) {
        console.error("Failed to make request:", error.message);
        const errorMessage = "That account does not exist. Please either enter your correct user ID and password or create a new account.";
        res.render("signin.ejs", {errorMessage: errorMessage});
    }
});

// Endpoint for submitting blog posts
app.post("/submit", async (req, res) => {
    const authorName = req.body["authorName"];
    const postTitle = req.body["postTitle"];
    const postText = req.body["postText"];
    const postDate = new Date().toJSON().slice(0, 10);
    // make sure the author is in the users database; if so, create and add new blog post
    try { 
        const id = await database.query("SELECT user_id FROM users WHERE name = $1", [authorName]);
        await database.query("INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created) VALUES ($1, $2, $3, $4, $5)", [authorName, id.rows[0].user_id, postTitle, postText, postDate]);
        blogPosts = [];
        const blogInfo = await database.query("SELECT * FROM blogs");
        blogInfo.rows.forEach((blog) => {
            const blogPost = {
                authorName: blog.creator_name,
                postTitle: blog.title,
                postText: blog.body,
                postDate: blog.date_created,
                postID: blog.blog_id
            };
            blogPosts.push(blogPost);
        });
        res.render("home.ejs", {blogPostList: blogPosts});
    }
    // if not, alert user
    catch (error)
    {
        console.error("Failed to make request:", error.message);
        const errorMessage = "Author name is not recognized. Please enter your name correctly.";
        res.render("home.ejs", {errorMessage: errorMessage, blogPostList: blogPosts});
    }
});

// Endpoint for loading editing form
app.post("/edit", async (req, res) => {
    editID = req.body["edit"];
    // check to make sure the author has the same id as the user currently logged in
    const editPostInfo = await database.query("SELECT * FROM blogs WHERE blog_id = $1", [editID]);
    if (editPostInfo.rows[0].creator_user_id == currentUserID) 
    {
        const editPost = {
            authorName: editPostInfo.rows[0].creator_name,
            postTitle: editPostInfo.rows[0].title,
            postText: editPostInfo.rows[0].body,
            postDate: editPostInfo.rows[0].date_created,
            postID: editPostInfo.rows[0].blog_id
        };
        res.render("edit.ejs", {postToEdit: editPost});
    }
    // if not, alert user
    else 
    {
        const errorMessage = "You are not permitted to edit blog posts you have not created."
        res.render("home.ejs", {errorMessage: errorMessage, blogPostList: blogPosts});
    }
});

// Endpoint for submitting edits
app.post("/submitEdit", async (req, res) => {
    const postTitle = req.body["newPostTitle"];
    const postText = req.body["newPostText"];
    const postDate = new Date().toJSON().slice(0, 10);
    await database.query("UPDATE blogs SET title = $1, body = $2, date_created = $3 WHERE blog_id = $4", [postTitle, postText, postDate, editID]);
    blogPosts = [];
    const blogInfo = await database.query("SELECT * FROM blogs");
    blogInfo.rows.forEach((blog) => {
        const blogPost = {
            authorName: blog.creator_name,
            postTitle: blog.title,
            postText: blog.body,
            postDate: blog.date_created,
            postID: blog.blog_id
        };
        blogPosts.push(blogPost);
    });
    res.render("home.ejs", {blogPostList: blogPosts});
});

app.post("/delete", async (req, res) => {
    deleteID = req.body["delete"];
    // check to make sure the author has the same id as the user currently logged in;
    const authorID = await database.query("SELECT creator_user_id FROM blogs WHERE blog_id = $1", [deleteID]);
    if (authorID.rows[0].creator_user_id == currentUserID) 
    {
        await database.query("DELETE FROM blogs WHERE blog_id = $1", [deleteID]);
        blogPosts = [];
        const blogInfo = await database.query("SELECT * FROM blogs");
        blogInfo.rows.forEach((blog) => {
            const blogPost = {
                authorName: blog.creator_name,
                postTitle: blog.title,
                postText: blog.body,
                postDate: blog.date_created,
                postID: blog.blog_id
            };
            blogPosts.push(blogPost);
        });
        res.render("home.ejs", {blogPostList: blogPosts});
    }
    // if not, alert user
    else 
    {
        const errorMessage = "You are not permitted to delete blog posts you have not created."
        res.render("home.ejs", {errorMessage: errorMessage, blogPostList: blogPosts});
    }
});

app.listen(port, () => {
    console.log(`Listening on port ${port}`);
});
