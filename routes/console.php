<?php

use Illuminate\\Support\\Facades\\Artisan;

Artisan::command('about:portfolio', function (): void {
    $this->comment('Laravel + React Task Manager API');
})->purpose('Display the portfolio app name');
