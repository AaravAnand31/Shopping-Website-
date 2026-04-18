<? php
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "shopping";

$conn = new mysqli($servername,$username,$password,$dbname);

if($conn->connect_error) die("Connection failed: " . $conn->connect_error);
$product_id = $_POST['product_id'];
$name = $_POST['name'];
$rating = $_POST['rating'];
$comment = $_POST['comment'];
$email = $_POST['email'];

$sql = "INSERT INTO reviews (product_id, name, rating, comment, email)
VALUES('$product_id','$name','$rating','$comment','$email')";

if($conn->query(sql)===TRUE) {
    echo "Success";
}
else {
    echo "Error: " . $conn->error;
}

$conn->close();
?>