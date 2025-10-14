DROP TABLE IF EXISTS blogs, users;

CREATE TABLE users (
	user_id VARCHAR(255) PRIMARY KEY,
	password VARCHAR(255),
	name VARCHAR(255)
);

CREATE TABLE blogs (
	blog_id SERIAL PRIMARY KEY,
	creator_name VARCHAR(255),
	creator_user_id VARCHAR(255) REFERENCES users,
	title VARCHAR(255),
	body TEXT,
	date_created TIMESTAMP
);

INSERT INTO users (user_id, password, name)
VALUES (001, 123, 'Wilfred Owen');

INSERT INTO users (user_id, password, name)
VALUES (002, 456, 'Ivor Gurney');

INSERT INTO users (user_id, password, name)
VALUES (003, 789, 'Isaac Rosenberg');

INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created)
VALUES ('Wilfred Owen', 1, 'Greater Love', 'Red lips are not so red \ As the stained stones kissed
		by the English dead', '1916-11-10 04:27:19');

INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created)
VALUES ('Isaac Rosenberg', 3, 'Break of Day in the Trenches', 'The darkness crumbles away. / It
		is the same old Druid time as ever.', '1916-12-04 07:45:11');

INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created)
VALUES ('Wilfred Owen', 1, 'Dulce et Decorum Est', 'Bent double like old beggars under sacks / 
        Knock-kneed, coughing like hags, we cursed through the sludge', '1916-10-23 17:02:01');

INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created)
VALUES ('Ivor Gurney', 2, 'To His Love',"He's gone, and all our plans / 
		Are useless indeed", '1916-04-02 10:17:49');

INSERT INTO blogs (creator_name, creator_user_id, title, body, date_created)
VALUES ('Wilfred Owen', 1, 'Anthem for Doomed Youth', 'What passing bells for those who die
		like cattle? / Only the monstrous anger of the guns', '1916-02-26 03:29:10');

