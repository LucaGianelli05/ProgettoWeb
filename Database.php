<?php
// Configurazione XAMPP standard. Se la tua è diversa, modifica solo questo file.
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

$db = mysqli_init();
// Interi e float tornano come numeri (non stringhe) nel JSON.
$db->options(MYSQLI_OPT_INT_AND_FLOAT_NATIVE, 1);
$db->real_connect('localhost', 'root', '', 'unitrip');
$db->set_charset('utf8mb4');