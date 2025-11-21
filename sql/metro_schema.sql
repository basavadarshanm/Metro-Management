-- 1. DROP DATABASE IF EXISTS
DROP DATABASE IF EXISTS metro_management;

-- 2. CREATE DATABASE AND USE IT
CREATE DATABASE metro_management;
USE metro_management;

-- 3. TABLE CREATION

-- Passenger Table
CREATE TABLE Passenger (
    Passenger_ID INT AUTO_INCREMENT PRIMARY KEY,
    First_Name VARCHAR(50) NOT NULL,
    Last_Name VARCHAR(50),
    Age INT
);

-- Passenger Mobile (1:N)
CREATE TABLE Passenger_Mobile (
    Passenger_ID INT NOT NULL,
    Mobile_No VARCHAR(15) NOT NULL,
    PRIMARY KEY (Passenger_ID, Mobile_No),
    FOREIGN KEY (Passenger_ID) REFERENCES Passenger(Passenger_ID) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Station Table
CREATE TABLE Station (
    Station_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL UNIQUE,
    Location VARCHAR(100)
);

-- Route Table
CREATE TABLE Route (
    Route_ID INT AUTO_INCREMENT PRIMARY KEY,
    Route_Name VARCHAR(100) NOT NULL,
    Start_Station_ID INT,
    End_Station_ID INT,
    FOREIGN KEY (Start_Station_ID) REFERENCES Station(Station_ID) ON DELETE SET NULL ON UPDATE CASCADE,
    FOREIGN KEY (End_Station_ID) REFERENCES Station(Station_ID) ON DELETE SET NULL ON UPDATE CASCADE
);

-- Train Table
CREATE TABLE Train (
    Train_ID INT AUTO_INCREMENT PRIMARY KEY,
    Train_Name VARCHAR(100) NOT NULL,
    Capacity INT,
    Route_ID INT,
    FOREIGN KEY (Route_ID) REFERENCES Route(Route_ID) ON DELETE SET NULL ON UPDATE CASCADE
);

-- Loco_Pilot Table
CREATE TABLE Loco_Pilot (
    Loco_Pilot_ID INT AUTO_INCREMENT PRIMARY KEY,
    Name VARCHAR(100) NOT NULL,
    Role VARCHAR(50),
    Age INT
);

-- Ticket Table
CREATE TABLE Ticket (
    Ticket_ID INT AUTO_INCREMENT PRIMARY KEY,
    Date_Time DATETIME NOT NULL,
    Fare DECIMAL(10,2),
    Source_Station_ID INT NOT NULL,
    Destination_Station_ID INT NOT NULL,
    Passenger_ID INT NOT NULL,
    Train_ID INT NOT NULL,
    FOREIGN KEY (Passenger_ID) REFERENCES Passenger(Passenger_ID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Train_ID) REFERENCES Train(Train_ID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Source_Station_ID) REFERENCES Station(Station_ID)
    ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Destination_Station_ID) REFERENCES Station(Station_ID)
    ON DELETE CASCADE ON UPDATE CASCADE
);

-- Smartcard Table
CREATE TABLE Smartcard (
    Card_ID INT AUTO_INCREMENT PRIMARY KEY,
    Issue_Date DATE NOT NULL,
    Expiry_Date DATE NOT NULL,
    Balance DECIMAL(10,2),
    Passenger_ID INT NOT NULL,
    FOREIGN KEY (Passenger_ID) REFERENCES Passenger(Passenger_ID) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Consists_Of (Route - Station) M:N
CREATE TABLE Consists_Of (
    Route_ID INT NOT NULL,
    Station_ID INT NOT NULL,
    PRIMARY KEY (Route_ID, Station_ID),
    FOREIGN KEY (Route_ID) REFERENCES Route(Route_ID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Station_ID) REFERENCES Station(Station_ID) ON DELETE CASCADE ON UPDATE CASCADE
);

-- Operates (LocoPilot - Train) M:N
CREATE TABLE Operates (
    Loco_Pilot_ID INT NOT NULL,
    Train_ID INT NOT NULL,
    PRIMARY KEY (Loco_Pilot_ID, Train_ID),
    FOREIGN KEY (Loco_Pilot_ID) REFERENCES Loco_Pilot(Loco_Pilot_ID) ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (Train_ID) REFERENCES Train(Train_ID) ON DELETE CASCADE ON UPDATE CASCADE
);

-- 4. SAMPLE DATA INSERTION

INSERT INTO Passenger (First_Name, Last_Name, Age)
VALUES ('Darshan', 'M', 28), ('Bhargav', 'S', 25), ('Rohit', 'Sharma', 30);

INSERT INTO Passenger_Mobile VALUES 
(1, '9876543210'), (1, '9123456780'), (2, '9876509876'), (3, '9123456789');

INSERT INTO Station (Name, Location) VALUES
('Majestic', 'Bangalore'),
('Silkboard', 'Bangalore'),
('Whitefield', 'Bangalore'),
('K R Pura', 'Bangalore'),
('Indiranagar', 'Bangalore'),
('Mysuru Road', 'Bangalore');

INSERT INTO Route (Route_Name, Start_Station_ID, End_Station_ID) VALUES
('Yellow Line', 1, 2),
('Purple Line', 5, 3),
('Green Line', 2, 4);

INSERT INTO Train (Train_Name, Capacity, Route_ID) VALUES
('Namma Metro', 500, 1),
('Metro Express', 400, 2),
('City Runner', 350, 3);

INSERT INTO Loco_Pilot (Name, Role, Age) VALUES
('Manoj Kumar', 'Chief Pilot', 45),
('Sujatha Rao', 'Assistant Pilot', 38);

INSERT INTO Ticket VALUES
(NULL, '2025-09-10 10:30:00', 55.00, 1, 2, 1, 1),
(NULL, '2025-09-11 08:00:00', 75.00, 5, 6, 2, 2),
(NULL, '2025-09-12 15:00:00', 70.00, 3, 4, 3, 3);

INSERT INTO Smartcard VALUES
(NULL, '2025-01-01', '2026-01-01', 2000.00, 1),
(NULL, '2025-03-15', '2026-03-15', 1500.00, 2),
(NULL, '2025-05-20', '2026-05-20', 3000.00, 3);

INSERT INTO Consists_Of VALUES
(1,1),(1,2),(2,5),(2,3),(3,2),(3,4);

INSERT INTO Operates VALUES
(1,1),(2,2);

--  TRIGGERS 

-- Prevent ticket purchase if balance is insufficient
DELIMITER $$
CREATE TRIGGER check_smartcard_balance BEFORE INSERT ON Ticket
FOR EACH ROW
BEGIN
    DECLARE bal DECIMAL(10,2);
    SELECT Balance INTO bal FROM Smartcard WHERE Passenger_ID = NEW.Passenger_ID;
    IF bal < NEW.Fare THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient balance in smartcard for ticket purchase.';
    END IF;
END $$
DELIMITER ;

-- Deduct balance after ticket purchase
DELIMITER $$
CREATE TRIGGER update_smartcard_balance AFTER INSERT ON Ticket
FOR EACH ROW
BEGIN
    UPDATE Smartcard SET Balance = Balance - NEW.Fare WHERE Passenger_ID = NEW.Passenger_ID;
END $$
DELIMITER ;

-- Functions
DELIMITER $$
CREATE FUNCTION GetSmartcardBalance(p_Passenger_ID INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    RETURN (SELECT Balance FROM Smartcard WHERE Passenger_ID = p_Passenger_ID);
END $$
DELIMITER ;

DELIMITER $$
CREATE FUNCTION CheckSufficientBalance(p_Passenger_ID INT, p_Fare DECIMAL(10,2))
RETURNS BOOLEAN
DETERMINISTIC
BEGIN
    RETURN (SELECT Balance >= p_Fare FROM Smartcard WHERE Passenger_ID = p_Passenger_ID);
END $$
DELIMITER ;

-- Get balance of passenger with Passenger_ID = 1
SELECT GetSmartcardBalance(1) AS Balance;

-- Calculate Fare Based on Number of Stations
DELIMITER $$
CREATE FUNCTION fn_calculate_fare(no_of_stations INT)
RETURNS DECIMAL(10,2)
DETERMINISTIC
BEGIN
    DECLARE fare DECIMAL(10,2);
    
    IF no_of_stations <= 3 THEN
        SET fare = no_of_stations * 10;
    ELSE
        SET fare = no_of_stations * 8;
    END IF;

    RETURN fare;
END $$
DELIMITER ;

SELECT fn_calculate_fare(2);

-- Stored Procedures
DELIMITER $$
CREATE PROCEDURE InsertTicket(
    IN p_Date_Time DATETIME,
    IN p_Fare DECIMAL(10,2),
    IN p_Source_Station_ID INT,
    IN p_Destination_Station_ID INT,
    IN p_Passenger_ID INT,
    IN p_Train_ID INT
)
BEGIN
    IF CheckSufficientBalance(p_Passenger_ID, p_Fare) THEN
        INSERT INTO Ticket(Date_Time, Fare, Source_Station_ID, Destination_Station_ID, Passenger_ID, Train_ID)
        VALUES(p_Date_Time, p_Fare, p_Source_Station_ID, p_Destination_Station_ID, p_Passenger_ID, p_Train_ID);
    ELSE
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Insufficient balance in smartcard for ticket purchase.';
    END IF;
END $$
DELIMITER ;

CALL InsertTicket('2025-10-26 12:00:00', 500, 1, 3, 1, 1);

DELIMITER $$
CREATE PROCEDURE AddBalanceToSmartcard(
    IN p_Passenger_ID INT,
    IN p_Amount DECIMAL(10,2)
)
BEGIN
    UPDATE Smartcard SET Balance = Balance + p_Amount WHERE Passenger_ID = p_Passenger_ID;
END $$
DELIMITER ;

CALL AddBalanceToSmartcard(1, 5000);

SELECT GetSmartcardBalance(1);

DELIMITER $$
CREATE PROCEDURE GetStationsInRoute(
    IN p_Route_ID INT
)
BEGIN
    SELECT S.Station_ID, S.Name, S.Location
    FROM Consists_Of C
    JOIN Station S ON C.Station_ID = S.Station_ID
    WHERE C.Route_ID = p_Route_ID
    ORDER BY S.Station_ID;
END $$
DELIMITER ;

CALL GetStationsInRoute(1);


-- SIMPLE SELECT QUERY
SELECT First_Name, Last_Name, Age 
FROM Passenger;

-- UPDATE OPERATION (DML)
UPDATE Passenger
SET Age = Age + 1
WHERE Passenger_ID = 1;

-- SAFE DELETE OPERATION (DML)
DELETE FROM Passenger_Mobile
WHERE Passenger_ID = 3 AND Mobile_No = '9123456789';

-- NESTED QUERY (SUBQUERY)
SELECT First_Name, Last_Name
FROM Passenger
WHERE Passenger_ID IN (
    SELECT Passenger_ID 
    FROM Smartcard 
    WHERE Balance > 2000
);

-- CORRELATED SUBQUERY
SELECT P.Passenger_ID, P.First_Name, P.Age
FROM Passenger P
WHERE P.Age > (
    SELECT AVG(P2.Age)
    FROM Ticket T
    JOIN Passenger P2 ON T.Passenger_ID = P2.Passenger_ID
    WHERE T.Passenger_ID = P.Passenger_ID
);

-- EXTRA DML INSERT
INSERT INTO Loco_Pilot (Name, Role, Age)
VALUES ('Anil Kumar', 'Backup Pilot', 40);
