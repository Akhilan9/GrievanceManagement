
import { LightningElement, wire } from 'lwc';
import getStatistics from '@salesforce/apex/GrievanceDashboardController.getStatistics';
import getRecentGrievances from '@salesforce/apex/GrievanceDashboardController.getRecentGrievances';
import { refreshApex } from '@salesforce/apex';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

const COLUMNS = [
    { label: 'Grievance Number', fieldName: 'Name' },
    { label: 'Subject', fieldName: 'Subject__c' },
    { label: 'Status', fieldName: 'Status__c' },
    { label: 'Priority', fieldName: 'Priority__c' },
    { label: 'Submission Date', fieldName: 'Submission_Date__c', type: 'date' }
];

export default class GrievanceDashboard extends LightningElement {

    totalGrievances = 0;
    openGrievances = 0;
    resolvedGrievances = 0;

    grievances = [];
    columns = COLUMNS;
    errorMessage = '';
    isLoading = true;

    wiredStatsResult;
    wiredGrievancesResult;

    @wire(getStatistics)
    wiredStats(result) {
        this.wiredStatsResult = result;

        if (result.data) {
            this.totalGrievances = result.data.total;
            this.openGrievances = result.data.open;
            this.resolvedGrievances = result.data.resolved;
            this.errorMessage = '';
        } else if (result.error) {
            this.errorMessage = 'Unable to load dashboard statistics.';
        }

        this.updateLoading();
    }

    @wire(getRecentGrievances)
    wiredRecords(result) {
        this.wiredGrievancesResult = result;

        if (result.data) {
            this.grievances = result.data;
            this.errorMessage = '';
        } else if (result.error) {
            this.errorMessage = 'Unable to load grievance records.';
        }

        this.updateLoading();
    }

    updateLoading() {
        if (this.wiredStatsResult && this.wiredGrievancesResult) {
            this.isLoading = false;
        }
    }

    get hasRecords() {
        return this.grievances && this.grievances.length > 0;
    }

    async handleRefresh() {
        this.isLoading = true;

        try {
            await Promise.all([
                refreshApex(this.wiredStatsResult),
                refreshApex(this.wiredGrievancesResult)
            ]);

            this.dispatchEvent(
                new ShowToastEvent({
                    title: 'Success',
                    message: 'Dashboard refreshed successfully.',
                    variant: 'success'
                })
            );
        } catch (error) {
            this.errorMessage = 'Unable to refresh dashboard.';
        } finally {
            this.isLoading = false;
        }
    }
}
