<?php
  require ("../functions/main_fns.php");
  require ("../controllers/MadnessController.php");
  
  $controller = new \YNotRadio\Controllers\MadnessController();

  $current_match = $controller->getCurrentMatch();
  if (!$current_match) {
    return;
  }

  $controller->renderScoreboard($current_match); 
?>
