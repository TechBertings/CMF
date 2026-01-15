import CompanyCodeDataUtils from '../../components/utils/CompanyCodeDataUtils';
const GoodReceivingHours = () => {
  const config = {
    tableName: 'GoodReceivingHours',
    title: 'Good Receiving Hours',
    singularTitle: '',
    codePrefix: 'GRH',
    codeField: 'GoodReceivingHoursCode',
    nameField: 'GoodReceivingHours',
    placeholder: 'e.g., Morning, Afternoon, '
  };

  return <CompanyCodeDataUtils config={config} />;
};

export default GoodReceivingHours;