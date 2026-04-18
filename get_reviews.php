<?php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "shopping";

$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) die("Connection failed: " . $conn->connect_error);

$product_id = $_GET['product_id'];

$sql = "SELECT * FROM reviews WHERE product_id = '$product_id' ORDER BY created_at DESC";
$result = $conn->query($sql);

$reviews = [];
while ($row = $result->fetch_assoc()) {
  $reviews[] = $row;
}

echo json_encode($reviews);
$conn->close();
?>
