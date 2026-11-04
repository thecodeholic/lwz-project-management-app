<?php

use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ProjectController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::inertia('/', 'welcome')->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', DashboardController::class)->name('dashboard');

    Route::resource('projects', ProjectController::class);
    Route::get('tasks/board', [TaskController::class, 'board'])->name('tasks.board');
    Route::resource('tasks', TaskController::class);
    Route::resource('users', UserController::class)->except('show');
});

require __DIR__.'/settings.php';
